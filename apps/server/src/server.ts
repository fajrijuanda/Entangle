import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import cors from "cors";
import { setupCanvasHandler } from "./handlers/canvasHandler";
import { setupRoomHandler } from "./handlers/roomHandler";
import { initRedis, isUsingRedis } from "./services/redisService";
import type {
  ServerToClientEvents,
  ClientToServerEvents,
  InterServerEvents,
  SocketData,
} from "./types";

const app = express();
const httpServer = createServer(app);

// Configure CORS for Socket.io
const io = new Server<
  ClientToServerEvents,
  ServerToClientEvents,
  InterServerEvents,
  SocketData
>(httpServer, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    methods: ["GET", "POST"],
  },
});

// Middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    redis: isUsingRedis() ? "connected" : "fallback to memory",
  });
});

// Socket.io connection handling
io.on("connection", (socket) => {
  console.log(`✨ User connected: ${socket.id}`);

  // Setup handlers
  setupRoomHandler(io, socket);
  setupCanvasHandler(io, socket);

  socket.on("disconnect", () => {
    console.log(`👋 User disconnected: ${socket.id}`);
  });
});

const PORT = process.env.PORT || 3001;

// Start server with Redis initialization
async function startServer() {
  // Try to connect to Redis (falls back to memory if unavailable)
  await initRedis();

  httpServer.listen(PORT, () => {
    console.log(`🚀 Entangle server running on http://localhost:${PORT}`);
    console.log(`📡 WebSocket ready for connections`);
    console.log(`💾 Storage: ${isUsingRedis() ? "Redis" : "In-memory"}`);
  });
}

startServer();
