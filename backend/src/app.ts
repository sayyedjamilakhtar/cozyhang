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
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json());
app.use(cookieParser());

// Routes
app.use("/api/auth", authRouter);
app.use("/api/rooms", roomRouter);
app.get("/api/ice-servers", verifyJWT, getIceServers);

export default app;
