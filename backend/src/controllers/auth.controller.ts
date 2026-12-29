import crypto from "crypto";
import bcrypt from "bcrypt";
import type { CookieOptions, Response } from "express";
import User from "../models/user.model.ts";
import ApiError from "../utils/ApiError.ts";
import ApiResponse from "../utils/ApiResponse.ts";
import AsyncHandler from "../utils/AsyncHandler.ts";
import sendOtpEmail, { sendPasswordResetEmail } from "../utils/sendEmail.ts";
import type { AuthRequest } from "../middlewares/auth.middleware.ts";

// Generate a random 6-digit OTP and hash it before saving to MongoDB
const createAndSendOtp = async (
  userId: unknown,
  email: string,
  name: string
) => {
  const otp = String(crypto.randomInt(100000, 999999));
  const hashedOtp = await bcrypt.hash(otp, 10);
  const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

  await User.findByIdAndUpdate(userId, {
    $set: { otp: hashedOtp, otpExpiresAt },
  });

  await sendOtpEmail(email, name, otp);
};

// Helper to create both access & refresh tokens and save refreshToken in DB
const generateAccessAndRefreshToken = async (userId: unknown) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, "User not found");
  }

  const accessToken = user.generateAccessToken();
  const refreshToken = user.generateRefreshToken();

  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });

  return { accessToken, refreshToken };
};

// Cookie settings:
// - localhost (dev): sameSite "lax", secure false (plain http)
// - production (HTTPS cross-domain): sameSite "none", secure true
const isProduction = process.env.NODE_ENV === "production";
const cookieOptions: CookieOptions = {
  httpOnly: true,
  sameSite: isProduction ? "none" : "lax",
  secure: isProduction,
};

// POST /api/auth/register
const registerUser = AsyncHandler(async (req, res: Response) => {
  const { name, email, password } = req.body;

  if (!name?.trim() || !email?.trim() || !password) {
    throw new ApiError(400, "Name, email, and password are required");
  }

  if (password.length < 8) {
    throw new ApiError(400, "Password must be at least 8 characters");
  }

  const normalizedEmail = email.trim().toLowerCase();

  const existedUser = await User.findOne({ email: normalizedEmail });
  if (existedUser) {
    if (existedUser.isVerified) {
      throw new ApiError(409, "User with this email already exists");
    }

    // If they signed up before but never verified, send a fresh OTP
    await createAndSendOtp(
      existedUser._id,
      existedUser.email,
      existedUser.name
    );

    return res.status(200).json(
      new ApiResponse(
        200,
        { email: existedUser.email, needsVerification: true },
        "Account exists but is not verified. A new OTP has been sent."
      )
    );
  }

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password,
    isVerified: false,
  });

  await createAndSendOtp(user._id, user.email, user.name);

  return res.status(201).json(
    new ApiResponse(
      201,
      { email: user.email, needsVerification: true },
      "OTP sent to your email. Please verify to finish signing up."
    )
  );
});

// POST /api/auth/verify-otp
const verifyOtp = AsyncHandler(async (req, res: Response) => {
  const { email, otp } = req.body;

  if (!email?.trim() || !otp?.trim()) {
    throw new ApiError(400, "Email and OTP are required");
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() });
  if (!user) {
    throw new ApiError(404, "User not found");
  }

  if (user.isVerified) {
    throw new ApiError(400, "Email is already verified. Please log in.");
  }

  if (!user.otp || !user.otpExpiresAt || user.otpExpiresAt < new Date()) {
    throw new ApiError(400, "OTP has expired. Please request a new one.");
  }

  const isOtpValid = await bcrypt.compare(otp.trim(), user.otp);
  if (!isOtpValid) {
    throw new ApiError(400, "Invalid OTP code");
  }

  // Mark verified and clear the OTP fields
  user.isVerified = true;
  await User.findByIdAndUpdate(user._id, {
    $set: { isVerified: true },
    $unset: { otp: 1, otpExpiresAt: 1 },
  });

  // Issue JWT cookies so the user is logged in right away
  const { accessToken, refreshToken } = await generateAccessAndRefreshToken(
    user._id
  );

  const verifiedUser = await User.findById(user._id).select(
    "-password -refreshToken -otp -otpExpiresAt"
  );

  return res
    .status(200)
    .cookie("accessToken", accessToken, cookieOptions)
    .cookie("refreshToken", refreshToken, cookieOptions)
    .json(
      new ApiResponse(
        200,
        { user: verifiedUser, accessToken },
        "Email verified successfully"
      )
    );
});

// POST /api/auth/resend-otp
const resendOtp = AsyncHandler(async (req, res: Response) => {
  const { email } = req.body;

  if (!email?.trim()) {
    throw new ApiError(400, "Email is required");
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() });
  if (!user) {
    throw new ApiError(404, "User not found");
  }

  if (user.isVerified) {
    throw new ApiError(400, "Email is already verified. Please log in.");
  }

  await createAndSendOtp(user._id, user.email, user.name);

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "A new OTP has been sent to your email"));
});

// POST /api/auth/login
const loginUser = AsyncHandler(async (req, res: Response) => {
  const { email, password } = req.body;

  if (!email?.trim() || !password) {
    throw new ApiError(400, "Email and password are required");
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() });
  if (!user) {
    throw new ApiError(404, "User does not exist");
  }

  const isPasswordValid = await user.isPasswordCorrect(password);
  if (!isPasswordValid) {
    throw new ApiError(401, "Invalid email or password");
  }

  if (!user.isVerified) {
    await createAndSendOtp(user._id, user.email, user.name);
    throw new ApiError(
      403,
      "Please verify your email first. We sent a fresh OTP to your inbox."
    );
  }

  const { accessToken, refreshToken } = await generateAccessAndRefreshToken(
    user._id
  );

  const loggedInUser = await User.findById(user._id).select(
    "-password -refreshToken -otp -otpExpiresAt"
  );

  return res
    .status(200)
    .cookie("accessToken", accessToken, cookieOptions)
    .cookie("refreshToken", refreshToken, cookieOptions)
    .json(
      new ApiResponse(
        200,
        { user: loggedInUser, accessToken },
        "User logged in successfully"
      )
    );
});

// GET /api/auth/me (protected)
const getCurrentUser = AsyncHandler(async (req: AuthRequest, res: Response) => {
  return res
    .status(200)
    .json(new ApiResponse(200, req.user, "Current user fetched successfully"));
});

// POST /api/auth/forgot-password
const forgotPassword = AsyncHandler(async (req, res: Response) => {
  const { email } = req.body;

  if (!email?.trim()) {
    throw new ApiError(400, "Email is required");
  }

  const normalizedEmail = email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail });

  // Return same message even if user doesn't exist (prevents email enumeration)
  if (!user) {
    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          {},
          "If an account exists with this email, a reset code has been sent."
        )
      );
  }

  const otp = String(crypto.randomInt(100000, 999999));
  const hashedOtp = await bcrypt.hash(otp, 10);
  const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

  await User.findByIdAndUpdate(user._id, {
    $set: { otp: hashedOtp, otpExpiresAt },
  });

  await sendPasswordResetEmail(user.email, user.name, otp);

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        {},
        "If an account exists with this email, a reset code has been sent."
      )
    );
});

// POST /api/auth/reset-password
const resetPassword = AsyncHandler(async (req, res: Response) => {
  const { email, otp, newPassword } = req.body;

  if (!email?.trim() || !otp?.trim() || !newPassword) {
    throw new ApiError(400, "Email, OTP, and new password are required");
  }

  if (newPassword.length < 8) {
    throw new ApiError(400, "New password must be at least 8 characters");
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() });
  if (!user) {
    throw new ApiError(400, "Invalid email or OTP code");
  }

  if (!user.otp || !user.otpExpiresAt || user.otpExpiresAt < new Date()) {
    throw new ApiError(400, "OTP has expired. Please request a new one.");
  }

  const isOtpValid = await bcrypt.compare(otp.trim(), user.otp);
  if (!isOtpValid) {
    throw new ApiError(400, "Invalid email or OTP code");
  }

  // Setting user.password triggers the pre("save") hook to hash it with bcrypt
  user.password = newPassword;
  user.refreshToken = "";
  await user.save();

  // Clear used OTP fields so the code cannot be reused
  await User.findByIdAndUpdate(user._id, {
    $unset: { otp: 1, otpExpiresAt: 1, refreshToken: 1 },
  });

  return res
    .status(200)
    .clearCookie("accessToken", cookieOptions)
    .clearCookie("refreshToken", cookieOptions)
    .json(
      new ApiResponse(
        200,
        {},
        "Password reset successfully. Please sign in with your new password."
      )
    );
});

// POST /api/auth/logout (protected)
const logoutUser = AsyncHandler(async (req: AuthRequest, res: Response) => {
  await User.findByIdAndUpdate(
    req.user?._id,
    {
      $unset: {
        refreshToken: 1,
      },
    },
    { new: true }
  );

  return res
    .status(200)
    .clearCookie("accessToken", cookieOptions)
    .clearCookie("refreshToken", cookieOptions)
    .json(new ApiResponse(200, {}, "User logged out successfully"));
});

export {
  registerUser,
  verifyOtp,
  resendOtp,
  loginUser,
  forgotPassword,
  resetPassword,
  getCurrentUser,
  logoutUser,
};
