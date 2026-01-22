import Redis from "ioredis";
import type { CanvasElement } from "../types";

// Redis connection configuration
const REDIS_URL = process.env.REDIS_URL || "redis://localhost:6379";

// Check if Redis is available (for development without Redis)
let redisClient: Redis | null = null;
let useRedis = false;

// In-memory fallback storage
const memoryStore = new Map<string, CanvasElement[]>();

// Initialize Redis connection
export async function initRedis(): Promise<boolean> {
  return new Promise((resolve) => {
    try {
      redisClient = new Redis(REDIS_URL, {
        maxRetriesPerRequest: 3,
        retryStrategy: (times) => {
          if (times > 3) {
            return null; // Stop retrying
          }
          return Math.min(times * 100, 3000);
        },
        lazyConnect: true,
      });

      redisClient.on("connect", () => {
        console.log("📦 Redis connected successfully");
        useRedis = true;
        resolve(true);
      });

      redisClient.on("error", (err) => {
        console.log("⚠️ Redis error:", err.message);
        if (!useRedis) {
          console.log("⚠️ Redis not available, using in-memory storage");
          redisClient = null;
          resolve(false);
        }
      });

      // Attempt connection
      redisClient.connect().catch(() => {
        console.log("⚠️ Redis connection failed, using in-memory storage");
        useRedis = false;
        redisClient = null;
        resolve(false);
      });

      // Timeout fallback
      setTimeout(() => {
        if (!useRedis) {
          console.log("⚠️ Redis connection timeout, using in-memory storage");
          resolve(false);
        }
      }, 3000);
    } catch (error) {
      console.log("⚠️ Redis initialization error, using in-memory storage");
      redisClient = null;
      useRedis = false;
      resolve(false);
    }
  });
}

// Get room elements
export async function getRoomElements(
  roomId: string,
): Promise<CanvasElement[]> {
  if (useRedis && redisClient) {
    try {
      const data = await redisClient.get(`room:${roomId}:elements`);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error("Redis get error:", error);
      return memoryStore.get(roomId) || [];
    }
  }
  return memoryStore.get(roomId) || [];
}

// Set room elements
export async function setRoomElements(
  roomId: string,
  elements: CanvasElement[],
): Promise<void> {
  // Also save to memory for fast access
  memoryStore.set(roomId, elements);

  if (useRedis && redisClient) {
    try {
      await redisClient.setex(
        `room:${roomId}:elements`,
        86400, // Expire after 24 hours
        JSON.stringify(elements),
      );
    } catch (error) {
      console.error("Redis set error:", error);
    }
  }
}

// Delete room (cleanup)
export async function deleteRoom(roomId: string): Promise<void> {
  memoryStore.delete(roomId);

  if (useRedis && redisClient) {
    try {
      await redisClient.del(`room:${roomId}:elements`);
      console.log(`🗑️ Room ${roomId} deleted from Redis`);
    } catch (error) {
      console.error("Redis delete error:", error);
    }
  }
}

// Get all room IDs (for cleanup)
export async function getAllRoomIds(): Promise<string[]> {
  if (useRedis && redisClient) {
    try {
      const keys = await redisClient.keys("room:*:elements");
      return keys.map((key) =>
        key.replace("room:", "").replace(":elements", ""),
      );
    } catch (error) {
      console.error("Redis keys error:", error);
      return Array.from(memoryStore.keys());
    }
  }
  return Array.from(memoryStore.keys());
}

// Check if using Redis
export function isUsingRedis(): boolean {
  return useRedis;
}
