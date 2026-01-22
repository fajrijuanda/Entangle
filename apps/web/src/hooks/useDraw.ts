"use client";

import { useState, useCallback, useRef } from "react";
import { v4 as uuidv4 } from "uuid";
import type { KonvaEventObject } from "konva/lib/Node";
import { useCanvasStore } from "@/store/useCanvasStore";
import type { CanvasElement, Point } from "@/types/canvas";

interface UseDrawProps {
  onNewElement?: (element: CanvasElement) => void;
  onDeleteElement?: (elementId: string) => void;
}

export function useDraw({ onNewElement, onDeleteElement }: UseDrawProps = {}) {
  const [isDrawing, setIsDrawing] = useState(false);
  const [startPos, setStartPos] = useState<Point | null>(null);
  const [currentPos, setCurrentPos] = useState<Point | null>(null);
  const [currentLine, setCurrentLine] = useState<Point[]>([]);
  const lineIdRef = useRef<string | null>(null);

  const {
    currentTool,
    strokeColor,
    fillColor,
    strokeWidth,
    addElement,
    elements,
    setElements,
  } = useCanvasStore();

  const handleMouseDown = useCallback(
    (e: KonvaEventObject<MouseEvent>) => {
      const stage = e.target.getStage();
      const pos = stage?.getPointerPosition();

      if (!pos) return;

      setIsDrawing(true);
      setStartPos(pos);
      setCurrentPos(pos);

      // For pen tool, start collecting points
      if (currentTool === "pen") {
        lineIdRef.current = uuidv4();
        setCurrentLine([pos]);
      }

      // For eraser tool, check if clicking on an element
      if (currentTool === "eraser") {
        const clickedShape = e.target;
        const shapeId = clickedShape.id();
        if (shapeId) {
          // Remove the element
          const newElements = elements.filter((el) => el.id !== shapeId);
          setElements(newElements);
          onDeleteElement?.(shapeId);
        }
      }
    },
    [currentTool, elements, setElements, onDeleteElement],
  );

  const handleMouseMove = useCallback(
    (e: KonvaEventObject<MouseEvent>) => {
      const stage = e.target.getStage();
      const pos = stage?.getPointerPosition();

      if (!pos) return;

      // Always update current position for preview
      if (isDrawing) {
        setCurrentPos(pos);

        // For pen tool, add points to current line
        if (currentTool === "pen") {
          setCurrentLine((prevLine) => [...prevLine, pos]);
        }
      }
    },
    [isDrawing, currentTool],
  );

  const handleMouseUp = useCallback(
    (e: KonvaEventObject<MouseEvent>) => {
      if (!isDrawing) return;

      const stage = e.target.getStage();
      const pos = stage?.getPointerPosition();

      if (!pos || !startPos) {
        setIsDrawing(false);
        setStartPos(null);
        setCurrentPos(null);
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
      } else if (currentTool === "rectangle") {
        const width = pos.x - startPos.x;
        const height = pos.y - startPos.y;

        // Only create if there's a visible size
        if (Math.abs(width) > 5 && Math.abs(height) > 5) {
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
        }
      } else if (currentTool === "circle") {
        const width = Math.abs(pos.x - startPos.x);
        const height = Math.abs(pos.y - startPos.y);

        // Only create if there's a visible size
        if (width > 5 && height > 5) {
          newElement = {
            id: uuidv4(),
            type: "circle",
            x: Math.min(startPos.x, pos.x) + width / 2,
            y: Math.min(startPos.y, pos.y) + height / 2,
            width: width,
            height: height,
            fill: fillColor,
            stroke: strokeColor,
            strokeWidth,
          };
        }
      } else if (currentTool === "text") {
        // Create text element at click position
        const text = prompt("Enter text:");
        if (text) {
          newElement = {
            id: uuidv4(),
            type: "text",
            x: startPos.x,
            y: startPos.y,
            text: text,
            fill: strokeColor,
            strokeWidth,
          };
        }
      }

      if (newElement) {
        // Optimistic update: add to local state immediately
        addElement(newElement);
        // Emit to server
        onNewElement?.(newElement);
      }

      setIsDrawing(false);
      setStartPos(null);
      setCurrentPos(null);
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

  // Calculate preview shape dimensions
  const getPreviewShape = useCallback(() => {
    if (!isDrawing || !startPos || !currentPos) return null;

    if (currentTool === "rectangle") {
      const width = currentPos.x - startPos.x;
      const height = currentPos.y - startPos.y;
      return {
        type: "rectangle" as const,
        x: width < 0 ? currentPos.x : startPos.x,
        y: height < 0 ? currentPos.y : startPos.y,
        width: Math.abs(width),
        height: Math.abs(height),
      };
    }

    if (currentTool === "circle") {
      const width = Math.abs(currentPos.x - startPos.x);
      const height = Math.abs(currentPos.y - startPos.y);
      return {
        type: "circle" as const,
        x: Math.min(startPos.x, currentPos.x) + width / 2,
        y: Math.min(startPos.y, currentPos.y) + height / 2,
        width: width,
        height: height,
      };
    }

    return null;
  }, [isDrawing, startPos, currentPos, currentTool]);

  return {
    isDrawing,
    startPos,
    currentPos,
    currentLine,
    previewShape: getPreviewShape(),
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
  };
}
