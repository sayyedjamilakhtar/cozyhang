import type { Response } from "express";
import ApiResponse from "../utils/ApiResponse.ts";
import AsyncHandler from "../utils/AsyncHandler.ts";
import type { AuthRequest } from "../middlewares/auth.middleware.ts";

// Backup public STUN servers (used if Cloudflare TURN is not configured or fails)
const FALLBACK_STUN_SERVERS = [
  { urls: "stun:stun.l.google.com:19302" },
  { urls: "stun:stun1.l.google.com:19302" },
  { urls: "stun:stun.cloudflare.com:3478" },
];

// GET /api/ice-servers (protected by verifyJWT)
// Fetches short-lived TURN credentials from Cloudflare using TURN_TOKEN_ID + TURN_API_TOKEN
const getIceServers = AsyncHandler(async (_req: AuthRequest, res: Response) => {
  const turnTokenId = process.env.TURN_TOKEN_ID;
  const turnApiToken = process.env.TURN_API_TOKEN;

  if (!turnTokenId || !turnApiToken) {
    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          FALLBACK_STUN_SERVERS,
          "TURN not configured, returning fallback STUN servers"
        )
      );
  }

  try {
    const cfRes = await fetch(
      `https://rtc.live.cloudflare.com/v1/turn/keys/${turnTokenId}/credentials/generate-ice-servers`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${turnApiToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ttl: 86400 }), // expires in 24 hours
      }
    );

    if (!cfRes.ok) {
      console.error("Cloudflare TURN API error:", cfRes.status);
      return res
        .status(200)
        .json(
          new ApiResponse(
            200,
            FALLBACK_STUN_SERVERS,
            "TURN API failed, returning fallback STUN servers"
          )
        );
    }

    const cfData = (await cfRes.json()) as {
      iceServers?: Array<Record<string, unknown>>;
    };

    const iceServers = Array.isArray(cfData.iceServers)
      ? cfData.iceServers
      : FALLBACK_STUN_SERVERS;

    return res
      .status(200)
      .json(new ApiResponse(200, iceServers, "ICE servers fetched successfully"));
  } catch (error) {
    console.error("Cloudflare TURN request failed:", error);
    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          FALLBACK_STUN_SERVERS,
          "TURN request failed, returning fallback STUN servers"
        )
      );
  }
});

export { getIceServers };
