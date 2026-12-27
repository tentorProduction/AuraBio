import Redis from "ioredis";
import { lazyClient } from "@/lib/request-scope";

export const redis = lazyClient("redis", () => {
  const redisUrl = process.env.REDIS_URL;
  if (!redisUrl) throw new Error("REDIS_URL environment variable is required");

  const client = new Redis(redisUrl, {
    maxRetriesPerRequest: 3,
    enableReadyCheck: true,
    retryStrategy: (times) => Math.min(times * 50, 2000),
  });
  client.on("error", (err) => console.error("[Redis Client Error]", err?.message || err));
  return client;
});
