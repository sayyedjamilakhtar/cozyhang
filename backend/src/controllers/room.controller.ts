import type { Response } from "express";
import Room from "../models/room.model.ts";
import ApiError from "../utils/ApiError.ts";
import ApiResponse from "../utils/ApiResponse.ts";
import AsyncHandler from "../utils/AsyncHandler.ts";
import type { AuthRequest } from "../middlewares/auth.middleware.ts";

// Helper to create a 5-character uppercase room code (matches frontend roomHelpers.ts)
const generateRoomCode = (): string => {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let code = "";
  for (let i = 0; i < 5; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
};

// GET /api/rooms — Get all rooms created by the logged-in user
const getMyRooms = AsyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    throw new ApiError(401, "Unauthorized request");
  }

  const rooms = await Room.find({ hostId: req.user._id }).sort({
    createdAt: -1,
  });

  return res
    .status(200)
    .json(new ApiResponse(200, rooms, "Rooms fetched successfully"));
});

// POST /api/rooms — Create a new room owned by the logged-in user
const createRoom = AsyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    throw new ApiError(401, "Unauthorized request");
  }

  const { title } = req.body;

  if (!title?.trim()) {
    throw new ApiError(400, "Room title is required");
  }

  // Generate a unique 5-character code
  let roomCode = generateRoomCode();
  while (await Room.findOne({ roomCode })) {
    roomCode = generateRoomCode();
  }

  const room = await Room.create({
    roomCode,
    title: title.trim(),
    hostId: req.user._id,
    status: "CREATED",
    participants: [
      {
        id: String(req.user._id),
        displayName: req.user.name || "Host",
        role: "HOST",
        status: "ADMITTED",
        isMuted: false,
        isCameraOff: false,
        isScreenShared: false,
        joinedAt: new Date(),
      },
    ],
  });

  return res
    .status(201)
    .json(new ApiResponse(201, room, "Room created successfully"));
});

// DELETE /api/rooms/:roomCode — Delete a room owned by the logged-in user
const deleteRoom = AsyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    throw new ApiError(401, "Unauthorized request");
  }

  const roomCode = String(req.params.roomCode || "").trim().toUpperCase();
  if (!roomCode) {
    throw new ApiError(400, "Room code is required");
  }

  // Only delete if both roomCode AND hostId match the logged-in user
  const deletedRoom = await Room.findOneAndDelete({
    roomCode,
    hostId: req.user._id,
  });

  if (!deletedRoom) {
    throw new ApiError(404, "Room not found or you are not allowed to delete it");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Room deleted successfully"));
});

export { getMyRooms, createRoom, deleteRoom };
