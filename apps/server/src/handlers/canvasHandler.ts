import type { Server, Socket } from "socket.io";
import type {
  ServerToClientEvents,
  ClientToServerEvents,
  InterServerEvents,
  SocketData,
  CanvasElement,
  Point,
} from "../types";
import { getRoomElements, setRoomElements } from "../services/redisService";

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

export function setupCanvasHandler(io: TypedServer, socket: TypedSocket) {
  // Handle new drawing element
  socket.on("client-draw-new", async (element: CanvasElement) => {
    const roomId = socket.data.roomId;
    if (!roomId) return;

    // Get current elements and add new one
    const elements = await getRoomElements(roomId);
    elements.push(element);
    await setRoomElements(roomId, elements);

    // Broadcast to all users in the room
    io.to(roomId).emit("server-draw-state", elements);

    console.log(
      `🎨 New element in room ${roomId}: ${element.type} (${element.id})`,
    );
  });

  // Handle element update (e.g., during drag)
  socket.on("client-draw-update", async (element: CanvasElement) => {
    const roomId = socket.data.roomId;
    if (!roomId) return;

    // Update element in storage
    const elements = await getRoomElements(roomId);
    const index = elements.findIndex((e) => e.id === element.id);

    if (index !== -1) {
      elements[index] = element;
      await setRoomElements(roomId, elements);

      // Broadcast updated state
      io.to(roomId).emit("server-draw-state", elements);
    }
  });

  // Handle cursor movement
  socket.on("client-cursor-move", (position: Point) => {
    const roomId = socket.data.roomId;
    if (!roomId) return;

    // Broadcast cursor position to other users
    socket.to(roomId).emit("user-cursor-move", socket.id, position);
  });
}
