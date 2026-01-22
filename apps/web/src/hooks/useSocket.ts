"use client";

import { useEffect, useRef, useCallback } from "react";
import { io, Socket } from "socket.io-client";
import { useCanvasStore } from "@/store/useCanvasStore";
import type {
  ServerToClientEvents,
  ClientToServerEvents,
  CanvasElement,
} from "@/types/canvas";

type TypedSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

const SOCKET_URL =
  process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:3001";

export function useSocket(roomId: string) {
  const socketRef = useRef<TypedSocket | null>(null);
  const { setElements, addUser, removeUser, setRoomId } = useCanvasStore();

  useEffect(() => {
    // Initialize socket connection
    socketRef.current = io(SOCKET_URL, {
      transports: ["websocket", "polling"],
    });

    const socket = socketRef.current;

    socket.on("connect", () => {
      console.log("✨ Connected to server:", socket.id);

      // Join the room
      socket.emit("join-room", roomId, (elements: CanvasElement[]) => {
        console.log(
          "🏠 Joined room:",
          roomId,
          "with",
          elements.length,
          "elements",
        );
        setElements(elements);
        setRoomId(roomId);
      });
    });

    // Listen for canvas state updates
    socket.on("server-draw-state", (elements: CanvasElement[]) => {
      setElements(elements);
    });

    // Listen for user events
    socket.on("user-joined", (userId: string) => {
      console.log("👋 User joined:", userId);
      addUser(userId);
    });

    socket.on("user-left", (userId: string) => {
      console.log("👋 User left:", userId);
      removeUser(userId);
    });

    socket.on("disconnect", () => {
      console.log("🔌 Disconnected from server");
    });

    // Cleanup on unmount
    return () => {
      socket.disconnect();
    };
  }, [roomId, setElements, addUser, removeUser, setRoomId]);

  // Emit new drawing element
  const emitNewElement = useCallback((element: CanvasElement) => {
    socketRef.current?.emit("client-draw-new", element);
  }, []);

  // Emit element update
  const emitUpdateElement = useCallback((element: CanvasElement) => {
    socketRef.current?.emit("client-draw-update", element);
  }, []);

  return {
    socket: socketRef.current,
    emitNewElement,
    emitUpdateElement,
  };
}
