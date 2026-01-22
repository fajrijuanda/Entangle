import type { Server, Socket } from "socket.io";
import type {
  ServerToClientEvents,
  ClientToServerEvents,
  InterServerEvents,
  SocketData,
  CanvasElement,
} from "../types";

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

// In-memory storage for room canvas elements
// In Phase 4, this will be moved to Redis
const roomElements: Map<string, CanvasElement[]> = new Map();

export function setupRoomHandler(io: TypedServer, socket: TypedSocket) {
  socket.on("join-room", (roomId: string, callback) => {
    // Leave previous rooms (except socket's own room)
    const rooms = Array.from(socket.rooms);
    rooms.forEach((room) => {
      if (room !== socket.id) {
        socket.leave(room);
      }
    });

    // Join new room
    socket.join(roomId);
    socket.data.roomId = roomId;
    socket.data.userId = socket.id;

    console.log(`🏠 User ${socket.id} joined room: ${roomId}`);

    // Initialize room if it doesn't exist
    if (!roomElements.has(roomId)) {
      roomElements.set(roomId, []);
    }

    // Send current canvas state to the joining user
    const elements = roomElements.get(roomId) || [];
    callback(elements);

    // Notify other users in the room
    socket.to(roomId).emit("user-joined", socket.id);
  });

  socket.on("disconnect", () => {
    const roomId = socket.data.roomId;
    if (roomId) {
      socket.to(roomId).emit("user-left", socket.id);
    }
  });
}

// Export for use in canvas handler
export { roomElements };
