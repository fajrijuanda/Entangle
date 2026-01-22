'use client';

import { useCanvasStore } from '@/store/useCanvasStore';

export function UserCursors() {
    const { userCursors } = useCanvasStore();

    // Convert Map to array for rendering
    const cursors = Array.from(userCursors.values());

    if (cursors.length === 0) return null;

    return (
        <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
            {cursors.map((cursor) => (
                <div
                    key={cursor.id}
                    className="absolute transition-all duration-75 ease-out"
                    style={{
                        left: cursor.position.x,
                        top: cursor.position.y,
                        transform: 'translate(-2px, -2px)',
                    }}
                >
                    {/* Cursor pointer */}
                    <svg
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.2))' }}
                    >
                        <path
                            d="M5.65376 12.4563L5.65354 12.4561L2.41052 3.17283C2.32593 2.93891 2.37533 2.67854 2.53852 2.49243C2.70171 2.30632 2.95254 2.22212 3.19619 2.27324L21.7954 6.10234C22.0358 6.15282 22.2303 6.32242 22.3121 6.55306C22.394 6.78371 22.3511 7.04085 22.1986 7.2324L14.1986 17.4824C14.0461 17.6739 13.8068 17.7743 13.5614 17.7468C13.316 17.7193 13.1053 17.5678 13.0007 17.3462L10.1543 11.4091L5.65376 12.4563Z"
                            fill={cursor.color}
                            stroke="white"
                            strokeWidth="1.5"
                        />
                    </svg>

                    {/* User ID label */}
                    <div
                        className="absolute left-5 top-5 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium text-white shadow-lg"
                        style={{ backgroundColor: cursor.color }}
                    >
                        {cursor.id.slice(0, 6)}
                    </div>
                </div>
            ))}
        </div>
    );
}
