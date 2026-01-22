import { create } from "zustand";
import type { CanvasElement, ToolType, Point } from "@/types/canvas";

// Cursor info for each connected user
interface UserCursor {
  id: string;
  position: Point;
  color: string;
}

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

  // User cursors
  userCursors: Map<string, UserCursor>;

  // History for undo/redo
  history: CanvasElement[][];
  historyIndex: number;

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

  // Cursor actions
  updateUserCursor: (userId: string, position: Point) => void;
  removeUserCursor: (userId: string) => void;

  // History actions
  undo: () => void;
  redo: () => void;
  pushToHistory: () => void;
}

// Generate random color for cursor
const cursorColors = [
  "#ef4444",
  "#f97316",
  "#eab308",
  "#22c55e",
  "#14b8a6",
  "#3b82f6",
  "#8b5cf6",
  "#ec4899",
];

const getRandomColor = () =>
  cursorColors[Math.floor(Math.random() * cursorColors.length)];

export const useCanvasStore = create<CanvasState>((set, get) => ({
  // Initial state
  elements: [],
  currentTool: "rectangle",
  strokeColor: "#000000",
  fillColor: "#3b82f6",
  strokeWidth: 2,
  roomId: null,
  connectedUsers: [],
  userCursors: new Map(),
  history: [],
  historyIndex: -1,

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

  // Cursor actions
  updateUserCursor: (userId, position) =>
    set((state) => {
      const newCursors = new Map(state.userCursors);
      const existing = newCursors.get(userId);
      newCursors.set(userId, {
        id: userId,
        position,
        color: existing?.color || getRandomColor(),
      });
      return { userCursors: newCursors };
    }),

  removeUserCursor: (userId) =>
    set((state) => {
      const newCursors = new Map(state.userCursors);
      newCursors.delete(userId);
      return { userCursors: newCursors };
    }),

  // History actions for undo/redo
  pushToHistory: () =>
    set((state) => {
      const newHistory = state.history.slice(0, state.historyIndex + 1);
      newHistory.push([...state.elements]);
      return {
        history: newHistory,
        historyIndex: newHistory.length - 1,
      };
    }),

  undo: () =>
    set((state) => {
      if (state.historyIndex > 0) {
        const newIndex = state.historyIndex - 1;
        return {
          elements: [...state.history[newIndex]],
          historyIndex: newIndex,
        };
      }
      return state;
    }),

  redo: () =>
    set((state) => {
      if (state.historyIndex < state.history.length - 1) {
        const newIndex = state.historyIndex + 1;
        return {
          elements: [...state.history[newIndex]],
          historyIndex: newIndex,
        };
      }
      return state;
    }),
}));
