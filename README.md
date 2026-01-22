# Entangle 🔗

A real-time collaborative whiteboard application where users can draw, add shapes, and collaborate together in real-time.

## Tech Stack

- **Frontend**: Next.js 14, TypeScript, Tailwind CSS, React-Konva, Zustand
- **Backend**: Express, Socket.io
- **Real-time**: WebSocket-based communication

## Features

- ✨ Create and join collaborative rooms
- 🎨 Draw rectangles and circles
- 🎯 Color picker for fill and stroke
- 🔄 Real-time synchronization across users

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/fajrijuanda/Entangle.git
cd Entangle

# Install dependencies for web
cd apps/web
npm install

# Install dependencies for server
cd ../server
npm install
```

### Running the Application

```bash
# Terminal 1: Start the server (port 3001)
cd apps/server
npm run dev

# Terminal 2: Start the frontend (port 3000)
cd apps/web
npm run dev
```

Visit **http://localhost:3000** to start collaborating!

## Project Structure

```
apps/
├── web/        # Next.js Frontend
└── server/     # Express + Socket.io Backend
```

## Roadmap

- [x] Phase 1: Foundation (MVP)
- [ ] Phase 2: Drawing Logic (Pen, more shapes)
- [ ] Phase 3: Collaboration Features (Live cursors, undo/redo)
- [ ] Phase 4: Optimization (Redis, deployment)

## License

MIT
