"use client";

import { useState, useCallback } from "react";
import { v4 as uuidv4 } from "uuid";
import { useCanvasStore } from "@/store/useCanvasStore";
import type { CanvasElement, Point } from "@/types/canvas";

interface UseDrawProps {
  onNewElement?: (element: CanvasElement) => void;
}

export function useDraw({ onNewElement }: UseDrawProps = {}) {
  const [isDrawing, setIsDrawing] = useState(false);
  const [startPos, setStartPos] = useState<Point | null>(null);

  const { currentTool, strokeColor, fillColor, strokeWidth, addElement } =
    useCanvasStore();

  const handleMouseDown = useCallback(
    (e: {
      target: { getStage: () => { getPointerPosition: () => Point | null } };
    }) => {
      const stage = e.target.getStage();
      const pos = stage.getPointerPosition();

      if (!pos) return;

      setIsDrawing(true);
      setStartPos(pos);
    },
    [],
  );

  const handleMouseUp = useCallback(
    (e: {
      target: { getStage: () => { getPointerPosition: () => Point | null } };
    }) => {
      if (!isDrawing || !startPos) return;

      const stage = e.target.getStage();
      const pos = stage.getPointerPosition();

      if (!pos) return;

      // Create new element based on current tool
      let newElement: CanvasElement | null = null;

      if (currentTool === "rectangle") {
        const width = pos.x - startPos.x;
        const height = pos.y - startPos.y;

        newElement = {
          id: uuidv4(),
          type: "rectangle",
          x: width < 0 ? pos.x : startPos.x,
          y: height < 0 ? pos.y : startPos.y,
          width: Math.abs(width),
          height: Math.abs(height),
          fill: fillColor,
          stroke: strokeColor,
          strokeWidth,
        };
      } else if (currentTool === "circle") {
        const radiusX = Math.abs(pos.x - startPos.x) / 2;
        const radiusY = Math.abs(pos.y - startPos.y) / 2;

        newElement = {
          id: uuidv4(),
          type: "circle",
          x: Math.min(startPos.x, pos.x) + radiusX,
          y: Math.min(startPos.y, pos.y) + radiusY,
          width: radiusX * 2,
          height: radiusY * 2,
          fill: fillColor,
          stroke: strokeColor,
          strokeWidth,
        };
      }

      if (newElement) {
        // Optimistic update: add to local state immediately
        addElement(newElement);

        // Emit to server
        onNewElement?.(newElement);
      }

      setIsDrawing(false);
      setStartPos(null);
    },
    [
      isDrawing,
      startPos,
      currentTool,
      strokeColor,
      fillColor,
      strokeWidth,
      addElement,
      onNewElement,
    ],
  );

  return {
    isDrawing,
    startPos,
    handleMouseDown,
    handleMouseUp,
  };
}
