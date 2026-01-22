import type { Server, Socket } from "socket.io";
import type {
  ServerToClientEvents,
  ClientToServerEvents,
  InterServerEvents,
  SocketData,
  CanvasElement,
} from "../types";
import {
  getRoomElements,
  setRoomElements,
  deleteRoom,
} from "../services/redisService";

type TypedServer = Server<
  ClientToServerEvents,
  ServerToClientEvents,
  InterServerEvents,
  SocketData
>;
type TypedSocket = Socket<
  ClientToServerEvents,
  ServerToClientEvents,
  InterServerEvents,
  SocketData
>;

// Track room user counts for cleanup
const roomUserCounts = new Map<string, number>();

export function setupRoomHandler(io: TypedServer, socket: TypedSocket) {
  socket.on("join-room", async (roomId: string, callback) => {
    // Leave previous rooms (except socket's own room)
    const rooms = Array.from(socket.rooms);
    rooms.forEach((room) => {
      if (room !== socket.id) {
        socket.leave(room);
        // Decrement user count for old room
        const count = roomUserCounts.get(room) || 0;
        if (count > 1) {
          roomUserCounts.set(room, count - 1);
        } else {
          roomUserCounts.delete(room);
        }
      }
    });

    // Join new room
    socket.join(roomId);
    socket.data.roomId = roomId;
    socket.data.userId = socket.id;

    // Increment user count
    const currentCount = roomUserCounts.get(roomId) || 0;
    roomUserCounts.set(roomId, currentCount + 1);

    console.log(
      `🏠 User ${socket.id} joined room: ${roomId} (${roomUserCounts.get(roomId)} users)`,
    );

    // Get current canvas state from Redis/memory
    const elements = await getRoomElements(roomId);
    callback(elements);

    // Notify other users in the room
    socket.to(roomId).emit("user-joined", socket.id);
  });

  socket.on("disconnect", async () => {
    const roomId = socket.data.roomId;
    if (roomId) {
      socket.to(roomId).emit("user-left", socket.id);

      // Decrement user count
      const count = roomUserCounts.get(roomId) || 0;
      if (count > 1) {
        roomUserCounts.set(roomId, count - 1);
        console.log(
          `👋 User left room ${roomId} (${count - 1} users remaining)`,
        );
      } else {
        roomUserCounts.delete(roomId);
        console.log(`🗑️ Room ${roomId} is now empty`);

        // Optional: Delete room data after a delay (e.g., 5 minutes)
        // For now, we keep data as it has 24h TTL in Redis
        // Uncomment below to delete immediately:
        // await deleteRoom(roomId);
      }
    }
  });
}

// Export for use in other modules
export { roomUserCounts };
