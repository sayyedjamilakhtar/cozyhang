import dotenv from "dotenv";
import http from "http";
import { Server } from "socket.io";
import app from "./app.ts";
import connectDB from "./db/db.ts";

dotenv.config({
  path: ".env",
});

const PORT = process.env.PORT || 8000;
const server = http.createServer(app);
const io = new Server(server);

// Socket.IO connection handler
io.on("connection", (socket) => {
  console.log("A user connected:", socket.id);

  // Handle new messages
  socket.on("chat message", (msg) => {
    console.log("Message received:", msg);
    io.emit("chat message", msg);
  });

  // Handle disconnection
  socket.on("disconnect", () => {
    console.log("A user disconnected:", socket.id);
  });
});

connectDB()
  .then(() => {
    // Use server.listen (not app.listen) so Socket.IO works on the same port
    server.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Database connection error:", error);
    process.exit(1);
  });
