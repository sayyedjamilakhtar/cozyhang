import mongoose, { Schema, type Model } from "mongoose";
import bcrypt from "bcrypt";
import jwt, { type SignOptions } from "jsonwebtoken";

interface IUser {
  name: string;
  email: string;
  password: string;
  refreshToken?: string;
  isVerified: boolean;
  otp?: string;
  otpExpiresAt?: Date;
}

interface IUserMethods {
  isPasswordCorrect(password: string): Promise<boolean>;
  generateAccessToken(): string;
  generateRefreshToken(): string;
}

type UserModel = Model<IUser, object, IUserMethods>;

const userSchema = new Schema<IUser, UserModel, IUserMethods>(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      index: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      trim: true,
      lowercase: true,
      unique: true,
      index: true,
    },
    password: {
      type: String,
      required: [true, "Password is required"],
    },
    refreshToken: {
      type: String,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    otp: {
      type: String,
    },
    otpExpiresAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

// Hash password automatically before saving if it was created or changed
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;

  this.password = await bcrypt.hash(this.password, 10);
});

// Compare a plain text password with the stored hashed password
userSchema.methods.isPasswordCorrect = async function (
  password: string
): Promise<boolean> {
  return bcrypt.compare(password, this.password);
};

// Create a short-lived access token
userSchema.methods.generateAccessToken = function (): string {
  const secret = process.env.ACCESS_TOKEN_SECRET;
  if (!secret) throw new Error("ACCESS_TOKEN_SECRET is missing in .env");

  const expiresIn = (process.env.ACCESS_TOKEN_EXPIRY ||
    "1d") as NonNullable<SignOptions["expiresIn"]>;

  return jwt.sign(
    {
      _id: this._id,
      name: this.name,
      email: this.email,
    },
    secret,
    { expiresIn }
  );
};

// Create a long-lived refresh token
userSchema.methods.generateRefreshToken = function (): string {
  const secret = process.env.REFRESH_TOKEN_SECRET;
  if (!secret) throw new Error("REFRESH_TOKEN_SECRET is missing in .env");

  const expiresIn = (process.env.REFRESH_TOKEN_EXPIRY ||
    "7d") as NonNullable<SignOptions["expiresIn"]>;

  return jwt.sign(
    {
      _id: this._id,
    },
    secret,
    { expiresIn }
  );
};

export const User = mongoose.model<IUser, UserModel>("User", userSchema);
export default User;
