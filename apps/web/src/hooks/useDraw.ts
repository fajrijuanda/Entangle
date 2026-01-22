"use client";

import { useState, useCallback, useRef } from "react";
import { v4 as uuidv4 } from "uuid";
import type { KonvaEventObject } from "konva/lib/Node";
import { useCanvasStore } from "@/store/useCanvasStore";
import type { CanvasElement, Point } from "@/types/canvas";

interface UseDrawProps {
  onNewElement?: (element: CanvasElement) => void;
}

export function useDraw({ onNewElement }: UseDrawProps = {}) {
  const [isDrawing, setIsDrawing] = useState(false);
  const [startPos, setStartPos] = useState<Point | null>(null);
  const [currentLine, setCurrentLine] = useState<Point[]>([]);
  const lineIdRef = useRef<string | null>(null);

  const { currentTool, strokeColor, fillColor, strokeWidth, addElement } =
    useCanvasStore();

  const handleMouseDown = useCallback(
    (e: KonvaEventObject<MouseEvent>) => {
      const stage = e.target.getStage();
      const pos = stage?.getPointerPosition();

      if (!pos) return;

      setIsDrawing(true);
      setStartPos(pos);

      // For pen tool, start collecting points
      if (currentTool === "pen") {
        lineIdRef.current = uuidv4();
        setCurrentLine([pos]);
      }
    },
    [currentTool],
  );

  const handleMouseMove = useCallback(
    (e: KonvaEventObject<MouseEvent>) => {
      if (!isDrawing) return;

      const stage = e.target.getStage();
      const pos = stage?.getPointerPosition();

      if (!pos) return;

      // For pen tool, add points to current line
      if (currentTool === "pen") {
        setCurrentLine((prevLine) => [...prevLine, pos]);
      }
    },
    [isDrawing, currentTool],
  );

  const handleMouseUp = useCallback(
    (e: KonvaEventObject<MouseEvent>) => {
      if (!isDrawing) return;

      const stage = e.target.getStage();
      const pos = stage?.getPointerPosition();

      if (!pos) {
        setIsDrawing(false);
        setStartPos(null);
        setCurrentLine([]);
        return;
      }

      let newElement: CanvasElement | null = null;

      if (currentTool === "pen" && currentLine.length > 1) {
        // Create freehand line element
        newElement = {
          id: lineIdRef.current || uuidv4(),
          type: "pen",
          points: currentLine,
          stroke: strokeColor,
          strokeWidth,
        };
      } else if (currentTool === "rectangle" && startPos) {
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
      } else if (currentTool === "circle" && startPos) {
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
      setCurrentLine([]);
      lineIdRef.current = null;
    },
    [
      isDrawing,
      startPos,
      currentLine,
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
    currentLine,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
  };
}
