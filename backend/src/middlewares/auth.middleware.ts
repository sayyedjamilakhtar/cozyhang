import type { Request } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import type { Types } from "mongoose";
import ApiError from "../utils/ApiError.ts";
import AsyncHandler from "../utils/AsyncHandler.ts";
import User from "../models/user.model.ts";

// Extend Express Request type so req.user is typed everywhere
export interface AuthRequest extends Request {
  user?: {
    _id: Types.ObjectId;
    name: string;
    email: string;
  };
}

export const verifyJWT = AsyncHandler(async (req: AuthRequest, _res, next) => {
  const token =
    req.cookies?.accessToken ||
    req.header("Authorization")?.replace("Bearer ", "");

  if (!token) {
    throw new ApiError(401, "Unauthorized request");
  }

  const secret = process.env.ACCESS_TOKEN_SECRET;
  if (!secret) {
    throw new ApiError(500, "ACCESS_TOKEN_SECRET is missing in .env");
  }

  try {
    const decodedToken = jwt.verify(token, secret) as JwtPayload;

    // Space-separated (not comma-separated) to exclude sensitive fields
    const user = await User.findById(decodedToken._id).select(
      "-password -refreshToken"
    );

    if (!user) {
      throw new ApiError(401, "Invalid access token");
    }

    req.user = user;
    next();
  } catch (error) {
    const err = error as Error;
    throw new ApiError(401, err?.message || "Invalid access token");
  }
});
