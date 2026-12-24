import crypto from "crypto";
import type { Response } from "express";
import ApiResponse from "../utils/ApiResponse.ts";
import AsyncHandler from "../utils/AsyncHandler.ts";
import type { AuthRequest } from "../middlewares/auth.middleware.ts";

// GET /api/ice-servers (protected by verifyJWT)
// Returns backup STUN servers + short-lived TURN credentials (if configured in .env)
const getIceServers = AsyncHandler(async (req: AuthRequest, res: Response) => {
  const iceServers: Array<Record<string, unknown>> = [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
    { urls: "stun:stun.cloudflare.com:3478" },
  ];

  const turnUrl = process.env.TURN_URL;
  const turnSecret = process.env.TURN_SECRET;

  // Generate temporary TURN credentials using HMAC-SHA1 (expires in 24 hours)
  if (turnUrl && turnSecret) {
    const expiryTimestamp = Math.floor(Date.now() / 1000) + 24 * 60 * 60;
    const userId = String(req.user?._id || "guest");
    const username = `${expiryTimestamp}:${userId}`;

    const credential = crypto
      .createHmac("sha1", turnSecret)
      .update(username)
      .digest("base64");

    iceServers.push({
      urls: turnUrl,
      username,
      credential,
    });
  }

  return res
    .status(200)
    .json(new ApiResponse(200, iceServers, "ICE servers fetched successfully"));
});

export { getIceServers };
