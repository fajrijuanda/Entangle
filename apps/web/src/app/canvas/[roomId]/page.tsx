'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { CanvasStage } from '@/components/board/CanvasStage';
import { ToolsPanel } from '@/components/board/ToolsPanel';
import { UserCursors } from '@/components/board/UserCursors';
import { useSocket } from '@/hooks/useSocket';
import { useCanvasStore } from '@/store/useCanvasStore';
import type { Point } from '@/types/canvas';

export default function CanvasPage() {
    const params = useParams();
    const roomId = params.roomId as string;

    const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
    const { emitNewElement, emitCursorMove } = useSocket(roomId);
    const { connectedUsers, undo, redo, pushToHistory } = useCanvasStore();

    // Handle window resize
    useEffect(() => {
        const updateDimensions = () => {
            setDimensions({
                width: window.innerWidth,
                height: window.innerHeight,
            });
        };

        updateDimensions();
        window.addEventListener('resize', updateDimensions);

        return () => window.removeEventListener('resize', updateDimensions);
    }, []);

    // Handle keyboard shortcuts for undo/redo
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
                e.preventDefault();
                if (e.shiftKey) {
                    redo();
                } else {
                    undo();
                }
            }
            if ((e.ctrlKey || e.metaKey) && e.key === 'y') {
                e.preventDefault();
                redo();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [undo, redo]);

    // Handle cursor movement
    const handleCursorMove = useCallback((position: Point) => {
        emitCursorMove(position);
    }, [emitCursorMove]);

    // Wrap onNewElement to also push to history
    const handleNewElement = useCallback((element: Parameters<typeof emitNewElement>[0]) => {
        pushToHistory();
        emitNewElement(element);
    }, [emitNewElement, pushToHistory]);

    return (
        <main className="relative w-screen h-screen overflow-hidden bg-gradient-to-br from-slate-50 via-blue-50 to-violet-50">
            {/* Header */}
            <header className="fixed top-0 left-0 right-0 z-10 px-6 py-4">
                <div className="flex items-center justify-between max-w-7xl mx-auto">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg shadow-violet-500/30">
                            <span className="text-white font-bold text-lg">E</span>
                        </div>
                        <div>
                            <h1 className="text-xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">
                                Entangle
                            </h1>
                            <p className="text-xs text-gray-500">Room: {roomId}</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        {/* User count badge */}
                        {connectedUsers.length > 0 && (
                            <div className="px-3 py-1.5 bg-violet-100 rounded-full border border-violet-200">
                                <span className="text-sm text-violet-700 font-medium">
                                    👥 {connectedUsers.length + 1} online
                                </span>
                            </div>
                        )}

                        {/* Undo/Redo buttons */}
                        <div className="flex gap-1 bg-white/80 backdrop-blur-xl rounded-full border border-gray-200/50 shadow-lg p-1">
                            <button
                                onClick={undo}
                                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
                                title="Undo (Ctrl+Z)"
                            >
                                ↩️
                            </button>
                            <button
                                onClick={redo}
                                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
                                title="Redo (Ctrl+Y)"
                            >
                                ↪️
                            </button>
                        </div>

                        <div className="px-4 py-2 bg-white/80 backdrop-blur-xl rounded-full border border-gray-200/50 shadow-lg">
                            <span className="text-sm text-gray-600">🟢 Connected</span>
                        </div>
                    </div>
                </div>
            </header>

            {/* Canvas */}
            <CanvasStage
                width={dimensions.width}
                height={dimensions.height}
                onNewElement={handleNewElement}
                onCursorMove={handleCursorMove}
            />

            {/* Tools Panel */}
            <ToolsPanel />

            {/* User Cursors */}
            <UserCursors />

            {/* Room ID Badge */}
            <div className="fixed bottom-4 right-4 px-4 py-2 bg-white/80 backdrop-blur-xl rounded-full border border-gray-200/50 shadow-lg">
                <span className="text-sm text-gray-600 font-mono">{roomId}</span>
            </div>
        </main>
    );
}
