'use client';

import { useCanvasStore } from '@/store/useCanvasStore';
import type { ToolType } from '@/types/canvas';

const tools: { type: ToolType; icon: string; label: string }[] = [
    { type: 'rectangle', icon: '▢', label: 'Rectangle' },
    { type: 'circle', icon: '○', label: 'Circle' },
    { type: 'pen', icon: '✏️', label: 'Pen' },
    { type: 'eraser', icon: '🧹', label: 'Eraser' },
    { type: 'text', icon: 'T', label: 'Text' },
];

export function ToolsPanel() {
    const {
        currentTool,
        setCurrentTool,
        strokeColor,
        setStrokeColor,
        fillColor,
        setFillColor,
        strokeWidth,
        setStrokeWidth
    } = useCanvasStore();

    return (
        <div className="fixed left-4 top-1/2 -translate-y-1/2 flex flex-col gap-2 p-3 bg-white/80 backdrop-blur-xl rounded-2xl shadow-2xl border border-gray-200/50">
            {/* Tools */}
            <div className="flex flex-col gap-1">
                {tools.map((tool) => (
                    <button
                        key={tool.type}
                        onClick={() => setCurrentTool(tool.type)}
                        className={`
              w-12 h-12 flex items-center justify-center rounded-xl text-lg
              transition-all duration-200 ease-out
              ${currentTool === tool.type
                                ? 'bg-gradient-to-br from-violet-500 to-purple-600 text-white shadow-lg shadow-violet-500/30 scale-105'
                                : 'bg-gray-100 hover:bg-gray-200 text-gray-700 hover:scale-105'
                            }
            `}
                        title={tool.label}
                    >
                        {tool.icon}
                    </button>
                ))}
            </div>

            {/* Divider */}
            <div className="h-px bg-gradient-to-r from-transparent via-gray-300 to-transparent my-2" />

            {/* Colors */}
            <div className="flex flex-col gap-2">
                <div className="flex flex-col gap-1">
                    <span className="text-xs text-gray-500 text-center">Fill</span>
                    <input
                        type="color"
                        value={fillColor}
                        onChange={(e) => setFillColor(e.target.value)}
                        className="w-12 h-8 rounded-lg cursor-pointer border-2 border-white shadow-md"
                    />
                </div>
                <div className="flex flex-col gap-1">
                    <span className="text-xs text-gray-500 text-center">Stroke</span>
                    <input
                        type="color"
                        value={strokeColor}
                        onChange={(e) => setStrokeColor(e.target.value)}
                        className="w-12 h-8 rounded-lg cursor-pointer border-2 border-white shadow-md"
                    />
                </div>
            </div>

            {/* Divider */}
            <div className="h-px bg-gradient-to-r from-transparent via-gray-300 to-transparent my-2" />

            {/* Stroke Width Slider */}
            <div className="flex flex-col gap-1">
                <span className="text-xs text-gray-500 text-center">Size</span>
                <div className="flex items-center justify-center">
                    <div
                        className="rounded-full bg-gray-800"
                        style={{
                            width: Math.max(8, strokeWidth * 2),
                            height: Math.max(8, strokeWidth * 2),
                            maxWidth: 24,
                            maxHeight: 24
                        }}
                    />
                </div>
                <input
                    type="range"
                    min="1"
                    max="20"
                    value={strokeWidth}
                    onChange={(e) => setStrokeWidth(Number(e.target.value))}
                    className="w-12 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-violet-500"
                />
                <span className="text-xs text-gray-400 text-center">{strokeWidth}px</span>
            </div>
        </div>
    );
}
