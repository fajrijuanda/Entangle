// Shared types for Entangle collaborative whiteboard
// Used by both frontend and backend

export type ToolType = "pen" | "eraser" | "rectangle" | "circle" | "text";

export interface Point {
  x: number;
  y: number;
}

export interface CanvasElement {
  id: string;
  type: ToolType;
  points?: Point[]; // For freehand drawing
  x?: number; // For shapes
  y?: number; // For shapes
  width?: number;
  height?: number;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  text?: string; // For sticky notes
  rotation?: number;
}

// Socket.io event interfaces
export interface ServerToClientEvents {
  "server-draw-state": (elements: CanvasElement[]) => void;
  "user-joined": (userId: string) => void;
  "user-left": (userId: string) => void;
  "user-cursor-move": (userId: string, position: Point) => void;
}

export interface ClientToServerEvents {
  "client-draw-new": (element: CanvasElement) => void;
  "client-draw-update": (element: CanvasElement) => void;
  "client-cursor-move": (position: Point) => void;
  "join-room": (
    roomId: string,
    callback: (elements: CanvasElement[]) => void,
  ) => void;
}

export interface InterServerEvents {
  ping: () => void;
}

export interface SocketData {
  roomId: string;
  userId: string;
}
