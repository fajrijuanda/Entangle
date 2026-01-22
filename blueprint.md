# Blueprint: Antigravity Whiteboard (Real-Time Collaboration)

## 1. Executive Summary

**Entangle** adalah aplikasi kanvas digital kolaboratif di mana pengguna dapat menggambar, menambahkan bentuk (shapes), dan menempelkan catatan (sticky notes) secara bersamaan (real-time).

Proyek ini bertujuan untuk mendemonstrasikan kemampuan **WebSocket**, **Canvas Manipulation**, dan **State Synchronization** tanpa bergantung pada logika CRUD tradisional.

---

## 2. Tech Stack & Architecture

### Core Stack

* **Frontend:** Next.js 14+ (App Router), TypeScript, Tailwind CSS.
* **Canvas Engine:** **React-Konva** (Library berbasis Canvas API untuk manipulasi objek yang mudah dan performan).
* **Real-Time Server:** Node.js (Express) + **Socket.io**.
* **State Management:** Zustand (Client-side) + Redis (Server-side temporary store/Cache).

### Architectural Pattern

Menggunakan pendekatan **Client-Server Event Driven Architecture**.

1. **Client (Publisher):** User melakukan aksi (menggambar garis) -> Emit Event ke Server.
2. **Server (Broker):** Menerima data -> Validasi -> Broadcast ke Client lain di "Room" yang sama.
3. **Client (Subscriber):** Menerima data baru -> Update State Lokal -> Re-render Canvas.

---

## 3. Database & Data Structure

Karena sifatnya *real-time*, kita tidak terlalu bergantung pada SQL di awal. Kita fokus pada struktur JSON yang dipertukarkan.

### Data Types (Shared Interface)

```typescript
// types/canvas.ts

export type ToolType = 'pen' | 'eraser' | 'rectangle' | 'circle' | 'text';

export interface Point {
  x: number;
  y: number;
}

export interface CanvasElement {
  id: string;
  type: ToolType;
  points?: Point[]; // Untuk freehand drawing
  x?: number;       // Untuk shapes
  y?: number;       // Untuk shapes
  width?: number;
  height?: number;
  fill?: string;
  stroke?: string;
  text?: string;    // Untuk sticky notes
  rotation?: number;
}

export interface ServerToClientEvents {
  'server-draw-state': (elements: CanvasElement[]) => void;
  'user-joined': (userId: string) => void;
  'user-cursor-move': (userId: string, position: Point) => void;
}

export interface ClientToServerEvents {
  'client-draw-new': (element: CanvasElement) => void;
  'client-cursor-move': (position: Point) => void;
  'join-room': (roomId: string) => void;
}
```


## 4. Folder Structure (Clean Architecture)

Struktur ini memisahkan UI (Components), Logika Bisnis (Hooks/Services), dan Komunikasi (Sockets).

**Plaintext**

```
/
├── apps/
│   ├── web/ (Next.js Application)
│   │   ├── src/
│   │   │   ├── app/
│   │   │   │   └── canvas/[roomId]/page.tsx  # Canvas Page
│   │   │   ├── components/
│   │   │   │   ├── board/
│   │   │   │   │   ├── CanvasStage.tsx       # Wrapper Konva Stage
│   │   │   │   │   ├── ToolsPanel.tsx        # Toolbar (Pen, Rect, dll)
│   │   │   │   │   └── UserCursors.tsx       # Render kursor user lain
│   │   │   │   └── ui/                       # Generic UI (Button, Modal)
│   │   │   ├── hooks/
│   │   │   │   ├── useSocket.ts              # Custom hook untuk koneksi socket
│   │   │   │   ├── useDraw.ts                # Logika menggambar (MouseDown, Move, Up)
│   │   │   │   └── useHistory.ts             # Undo/Redo Logic
│   │   │   ├── store/
│   │   │   │   └── useCanvasStore.ts         # Zustand State (Elements array)
│   │   │   └── utils/
│   │   │       └── drawHelpers.ts            # Helper function (e.g., getMousePos)
│   │
│   └── server/ (Express + Socket.io Server)
│       ├── src/
│       │   ├── handlers/                     # Socket Event Handlers
│       │   │   ├── roomHandler.ts            # Logic join/leave room
│       │   │   └── canvasHandler.ts          # Logic broadcast drawing
│       │   ├── services/
│       │   │   └── redisService.ts           # Interaksi dengan Redis
│       │   └── server.ts                     # Entry point
│
├── packages/ (Optional: Monorepo shared types)
│   └── types/
│       └── index.ts
```


## 5. Key Modules Implementation Logic

### A. The "UseSocket" Hook (Frontend)

Hook ini membungkus kompleksitas koneksi socket agar komponen UI tetap bersih.

**Tanggung Jawab:**

1. Menginisialisasi koneksi saat  *mount* .
2. Mendengarkan event `server-draw-state` dan mengupdate Zustand Store.
3. Membersihkan koneksi saat  *unmount* .

### B. The "CanvasHandler" (Backend)

Controller untuk mengatur lalu lintas data gambar.

**Logic Flow:**

1. Menerima event `client-draw-new` dari User A.
2. Menyimpan elemen baru tersebut ke array sementara di server (Memory/Redis).
3. Melakukan `socket.to(roomId).emit('server-draw-state', updatedElements)` ke User B, C, D.

### C. Optimistic UI Updates (Performance Tip)

Agar terasa instan, Client tidak menunggu server membalas.

1. User A menggambar -> Langsung update Local State (Zustand).
2. Secara bersamaan, emit event ke Server.
3. Jika Server gagal/reject, baru lakukan *rollback* (jarang terjadi di aplikasi whiteboard).


## 6. Development Roadmap

### Phase 1: The Foundation (MVP)

* [ ] Setup Next.js + Tailwind.
* [ ] Setup Express + Socket.io Server.
* [ ] Integrasi **React-Konva** dasar (bisa menggambar kotak statis).
* [ ] Koneksi Socket: Fitur Join Room.

### Phase 2: Drawing Logic

* [ ] Implementasi `useDraw` hook (Freehand drawing menggunakan Konva `Line`).
* [ ] Implementasi Shape Tool (Rectangle, Circle).
* [ ] Sinkronisasi gambar via Socket (User A menggambar, User B melihat).

### Phase 3: Collaboration Features

* [ ] **Live Cursors:** Menampilkan posisi mouse user lain dengan nama mereka.
* [ ] **Color Picker:** Mengubah warna goresan.
* [ ] **Undo/Redo:** Mengelola stack history state.

### Phase 4: Optimization (Refactoring)

* [ ] Pindahkan state server ke Redis (agar data tidak hilang saat server restart).
* [ ] Implementasi **Room Cleanup** (menghapus data room jika kosong).
* [ ] Deploy (Next.js ke Vercel, Socket Server ke VPS/Railway/Render).



## 7. Clean Code Checklist

* **No Magic Numbers:** Pindahkan konfigurasi warna, ukuran stroke, dll ke file constants.
* **Small Components:** Pecah `CanvasStage` menjadi sub-komponen seperti `LayerBackground`, `LayerDrawing`, `LayerCursors`.
* **Typed Events:** Jangan gunakan `any` pada payload socket. Gunakan interface yang sudah didefinisikan.
* **Custom Hooks:** Jangan menulis logika `socket.on` di dalam `useEffect` komponen secara langsung. Pindahkan ke hook.
