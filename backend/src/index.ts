import dotenv from "dotenv";
import http from "http";
import { Server } from "socket.io";
import app from "./app.ts";
import connectDB from "./db/db.ts";

dotenv.config({
  path: ".env",
});

const PORT = process.env.PORT || 8000;
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

type RoomParticipant = {
  socketId: string;
  userId: string;
  displayName: string;
  isMuted: boolean;
  isCameraOff: boolean;
};

// Track currently connected participants in each room: roomCode -> participants[]
const activeRooms = new Map<string, RoomParticipant[]>();

// Wrap Express app in a raw HTTP server so Socket.IO shares the same port
const server = http.createServer(app);

// Attach Socket.IO with CORS configured for the React frontend
export const io = new Server(server, {
  cors: {
    origin: CLIENT_URL,
    methods: ["GET", "POST"],
    credentials: true,
  },
});

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  // Helper used by both explicit "leave-room" and unexpected "disconnect"
  const removeFromCurrentRoom = () => {
    const roomCode = socket.data.roomCode as string | undefined;
    if (!roomCode) return;

    const currentList = activeRooms.get(roomCode) || [];
    const updatedList = currentList.filter(
      (person) => person.socketId !== socket.id
    );

    if (updatedList.length === 0) {
      activeRooms.delete(roomCode);
    } else {
      activeRooms.set(roomCode, updatedList);
    }

    socket.to(roomCode).emit("user-left", {
      socketId: socket.id,
      userId: socket.data.userId,
    });

    socket.leave(roomCode);
    socket.data.roomCode = undefined;
    console.log(`User ${socket.id} left room ${roomCode}`);
  };

  // Client joins a room
  socket.on(
    "join-room",
    ({
      roomCode,
      userId,
      displayName,
      isMuted = false,
      isCameraOff = false,
    }: {
      roomCode: string;
      userId: string;
      displayName?: string;
      isMuted?: boolean;
      isCameraOff?: boolean;
    }) => {
      if (!roomCode || !userId) return;

      const code = roomCode.trim().toUpperCase();

      // If this socket was already in another room, leave it first
      if (socket.data.roomCode && socket.data.roomCode !== code) {
        removeFromCurrentRoom();
      }

      socket.join(code);
      socket.data.roomCode = code;
      socket.data.userId = userId;

      const newParticipant: RoomParticipant = {
        socketId: socket.id,
        userId,
        displayName: displayName?.trim() || "Guest",
        isMuted,
        isCameraOff,
      };

      // Avoid duplicates if the same socket re-emits join-room
      const existingList = (activeRooms.get(code) || []).filter(
        (person) => person.socketId !== socket.id
      );
      const updatedList = [...existingList, newParticipant];
      activeRooms.set(code, updatedList);

      // Send everyone currently in the room to the newly joined user
      socket.emit("room-participants", existingList);

      // Notify everyone else in this room that a new user joined
      socket.to(code).emit("user-joined", newParticipant);

      console.log(
        `${newParticipant.displayName} (${socket.id}) joined room ${code} (${updatedList.length} total)`
      );
    }
  );

  // Live room chat: broadcast message to everyone in the same room
  socket.on(
    "send-message",
    ({
      roomCode,
      senderId,
      sender,
      text,
    }: {
      roomCode: string;
      senderId?: string;
      sender: string;
      text: string;
    }) => {
      const code = roomCode?.trim().toUpperCase() || socket.data.roomCode;
      const cleanText = text?.trim();
      if (!code || !cleanText) return;

      const message = {
        id: crypto.randomUUID(),
        senderId: senderId || socket.id,
        sender: sender?.trim() || "Guest",
        text: cleanText,
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };

      // io.to(code) sends to everyone in this room INCLUDING the sender
      io.to(code).emit("receive-message", message);
    }
  );

  // Explicit leave (e.g. clicking "Leave" button)
  socket.on("leave-room", removeFromCurrentRoom);

  // Automatic cleanup when closing tab or losing internet
  socket.on("disconnect", () => {
    removeFromCurrentRoom();
    console.log("User disconnected:", socket.id);
  });
});

connectDB()
  .then(() => {
    server.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Database connection error:", error);
    process.exit(1);
  });
