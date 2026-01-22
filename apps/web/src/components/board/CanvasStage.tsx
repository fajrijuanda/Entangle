'use client';

import { useSyncExternalStore } from 'react';
import { Stage, Layer, Rect, Circle, Line, Ellipse, Text } from 'react-konva';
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
    const { elements, strokeColor, fillColor, strokeWidth, currentTool } = useCanvasStore();
    const {
        handleMouseDown,
        handleMouseMove,
        handleMouseUp,
        currentLine,
        isDrawing,
        previewShape
    } = useDraw({ onNewElement });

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

    // Get cursor style based on tool
    const getCursorStyle = () => {
        switch (currentTool) {
            case 'eraser':
                return 'not-allowed';
            case 'text':
                return 'text';
            default:
                return 'crosshair';
        }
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
            style={{ backgroundColor: '#f8fafc', cursor: getCursorStyle() }}
        >
            <Layer>
                {/* Render all saved elements */}
                {elements.map((element) => {
                    if (element.type === 'rectangle') {
                        return (
                            <Rect
                                key={element.id}
                                id={element.id}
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
                            <Ellipse
                                key={element.id}
                                id={element.id}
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
                                id={element.id}
                                points={flatPoints}
                                stroke={element.stroke}
                                strokeWidth={element.strokeWidth}
                                tension={0.5}
                                lineCap="round"
                                lineJoin="round"
                            />
                        );
                    }

                    if (element.type === 'text' && element.text) {
                        return (
                            <Text
                                key={element.id}
                                id={element.id}
                                x={element.x}
                                y={element.y}
                                text={element.text}
                                fontSize={element.strokeWidth ? element.strokeWidth * 8 : 16}
                                fill={element.fill || element.stroke}
                                fontFamily="Inter, sans-serif"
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
                        opacity={0.7}
                    />
                )}

                {/* Render shape preview (semi-transparent) */}
                {previewShape && previewShape.type === 'rectangle' && (
                    <Rect
                        x={previewShape.x}
                        y={previewShape.y}
                        width={previewShape.width}
                        height={previewShape.height}
                        fill={fillColor}
                        stroke={strokeColor}
                        strokeWidth={strokeWidth}
                        cornerRadius={4}
                        opacity={0.5}
                        dash={[10, 5]}
                    />
                )}

                {previewShape && previewShape.type === 'circle' && (
                    <Ellipse
                        x={previewShape.x}
                        y={previewShape.y}
                        radiusX={previewShape.width / 2}
                        radiusY={previewShape.height / 2}
                        fill={fillColor}
                        stroke={strokeColor}
                        strokeWidth={strokeWidth}
                        opacity={0.5}
                        dash={[10, 5]}
                    />
                )}
            </Layer>
        </Stage>
    );
}
