import { create } from "zustand";
import type { CanvasElement, ToolType } from "@/types/canvas";

interface CanvasState {
  // Canvas elements
  elements: CanvasElement[];

  // Current tool
  currentTool: ToolType;

  // Drawing settings
  strokeColor: string;
  fillColor: string;
  strokeWidth: number;

  // Room info
  roomId: string | null;
  connectedUsers: string[];

  // Actions
  setElements: (elements: CanvasElement[]) => void;
  addElement: (element: CanvasElement) => void;
  updateElement: (element: CanvasElement) => void;
  setCurrentTool: (tool: ToolType) => void;
  setStrokeColor: (color: string) => void;
  setFillColor: (color: string) => void;
  setStrokeWidth: (width: number) => void;
  setRoomId: (roomId: string) => void;
  addUser: (userId: string) => void;
  removeUser: (userId: string) => void;
}

export const useCanvasStore = create<CanvasState>((set) => ({
  // Initial state
  elements: [],
  currentTool: "rectangle",
  strokeColor: "#000000",
  fillColor: "#3b82f6",
  strokeWidth: 2,
  roomId: null,
  connectedUsers: [],

  // Actions
  setElements: (elements) => set({ elements }),

  addElement: (element) =>
    set((state) => ({ elements: [...state.elements, element] })),

  updateElement: (element) =>
    set((state) => ({
      elements: state.elements.map((e) => (e.id === element.id ? element : e)),
    })),

  setCurrentTool: (tool) => set({ currentTool: tool }),
  setStrokeColor: (color) => set({ strokeColor: color }),
  setFillColor: (color) => set({ fillColor: color }),
  setStrokeWidth: (width) => set({ strokeWidth: width }),
  setRoomId: (roomId) => set({ roomId }),

  addUser: (userId) =>
    set((state) => ({
      connectedUsers: [...state.connectedUsers, userId],
    })),

  removeUser: (userId) =>
    set((state) => ({
      connectedUsers: state.connectedUsers.filter((id) => id !== userId),
    })),
}));
