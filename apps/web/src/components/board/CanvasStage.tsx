'use client';

import { useState, useSyncExternalStore } from 'react';
import { Stage, Layer, Rect, Circle, Line } from 'react-konva';
import type { KonvaEventObject } from 'konva/lib/Node';
import { useCanvasStore } from '@/store/useCanvasStore';
import { useDraw } from '@/hooks/useDraw';
import type { CanvasElement, Point } from '@/types/canvas';

interface CanvasStageProps {
    width: number;
    height: number;
    onNewElement?: (element: CanvasElement) => void;
    onCursorMove?: (position: Point) => void;
}

// Helper to check if we're on the client
const subscribe = () => () => { };
const getSnapshot = () => true;
const getServerSnapshot = () => false;

export function CanvasStage({ width, height, onNewElement, onCursorMove }: CanvasStageProps) {
    const isMounted = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
    const { elements, strokeColor, strokeWidth } = useCanvasStore();
    const { handleMouseDown, handleMouseMove, handleMouseUp, currentLine, isDrawing } = useDraw({ onNewElement });

    // Handle mouse move for both drawing and cursor broadcast
    const handleStageMouseMove = (e: KonvaEventObject<MouseEvent>) => {
        const stage = e.target.getStage();
        const pos = stage?.getPointerPosition();

        if (pos) {
            // Broadcast cursor position to other users
            onCursorMove?.(pos);
        }

        // Continue with drawing logic
        handleMouseMove(e);
    };

    if (!isMounted) {
        return (
            <div
                style={{
                    width,
                    height,
                    backgroundColor: '#f8fafc',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                }}
            >
                <div className="animate-pulse text-gray-400">Loading canvas...</div>
            </div>
        );
    }

    // Flatten current line points for Konva
    const currentLineFlat = currentLine.flatMap(p => [p.x, p.y]);

    return (
        <Stage
            width={width}
            height={height}
            onMouseDown={handleMouseDown}
            onMouseMove={handleStageMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            style={{ backgroundColor: '#f8fafc', cursor: 'crosshair' }}
        >
            <Layer>
                {/* Render all saved elements */}
                {elements.map((element) => {
                    if (element.type === 'rectangle') {
                        return (
                            <Rect
                                key={element.id}
                                x={element.x}
                                y={element.y}
                                width={element.width}
                                height={element.height}
                                fill={element.fill}
                                stroke={element.stroke}
                                strokeWidth={element.strokeWidth}
                                cornerRadius={4}
                                shadowColor="rgba(0,0,0,0.1)"
                                shadowBlur={8}
                                shadowOffsetX={2}
                                shadowOffsetY={2}
                            />
                        );
                    }

                    if (element.type === 'circle') {
                        return (
                            <Circle
                                key={element.id}
                                x={element.x}
                                y={element.y}
                                radiusX={element.width ? element.width / 2 : 0}
                                radiusY={element.height ? element.height / 2 : 0}
                                fill={element.fill}
                                stroke={element.stroke}
                                strokeWidth={element.strokeWidth}
                                shadowColor="rgba(0,0,0,0.1)"
                                shadowBlur={8}
                                shadowOffsetX={2}
                                shadowOffsetY={2}
                            />
                        );
                    }

                    if (element.type === 'pen' && element.points) {
                        const flatPoints = element.points.flatMap(p => [p.x, p.y]);
                        return (
                            <Line
                                key={element.id}
                                points={flatPoints}
                                stroke={element.stroke}
                                strokeWidth={element.strokeWidth}
                                tension={0.5}
                                lineCap="round"
                                lineJoin="round"
                            />
                        );
                    }

                    return null;
                })}

                {/* Render current line being drawn (live feedback) */}
                {isDrawing && currentLineFlat.length >= 4 && (
                    <Line
                        points={currentLineFlat}
                        stroke={strokeColor}
                        strokeWidth={strokeWidth}
                        tension={0.5}
                        lineCap="round"
                        lineJoin="round"
                        opacity={0.8}
                    />
                )}
            </Layer>
        </Stage>
    );
}
