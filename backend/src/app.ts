import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import authRouter from "./routes/auth.routes.ts";
import roomRouter from "./routes/room.routes.ts";
import { verifyJWT } from "./middlewares/auth.middleware.ts";
import { getIceServers } from "./controllers/ice.controller.ts";

const app = express();

// Allow frontend to send cookies (HTTP-only JWT)
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5174",
    credentials: true,
  })
);

// Simple health check for Render to prevent sleep
app.get("/api/health", (_req, res) => res.json({ ok: true }));

app.use(express.json());
app.use(cookieParser());

// Routes
app.use("/api/auth", authRouter);
app.use("/api/rooms", roomRouter);
app.get("/api/ice-servers", verifyJWT, getIceServers);

export default app;
