import app from "./app.ts";
import dotenv from "dotenv";
import connectDB from "./db/db.ts";
import http from "http";
import { Server } from "socket.io";

dotenv.config({
  path: ".env",
});

const server = http.createServer(app);
const io = new Server(server);

// Socket.IO connection handler
io.on("connection", (socket) => {
  console.log("A user connected");

  // Handle new messages
  socket.on("chat message", (msg) => {
    console.log("Message received:", msg);
    // Broadcast the message to all connected clients
    io.emit("chat message", msg);
  });

  // Handle disconnection
  socket.on("disconnect", () => {
    console.log("A user disconnected");
  });
});

connectDB()
  .then(() => {
    app.listen(process.env.PORT || 8000, () => {
      console.log(`Server is running on port ${process.env.PORT}`);
    });
  })
  .catch((error) => {
    console.error("Database connection error:", error);
    process.exit(1);
  });
