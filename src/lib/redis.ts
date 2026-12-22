import Redis from "ioredis";

const globalForRedis = globalThis as unknown as {
  redisInstance?: Redis;
};

function createRedisClient(): Redis {
  const redisUrl = process.env.REDIS_URL;
  if (!redisUrl) {
    throw new Error("REDIS_URL environment variable is required");
  }

  const client = new Redis(redisUrl, {
    maxRetriesPerRequest: 3,
    enableReadyCheck: true,
    lazyConnect: false,
    retryStrategy(times) {
      return Math.min(times * 50, 2000);
    },
  });

  client.on("error", (err) => {
    console.error("[Redis Client Error]", err?.message || err);
  });

  return client;
}

// Connect on first use, so that `next build` can import this module without REDIS_URL.
function getClient(): Redis {
  return (globalForRedis.redisInstance ??= createRedisClient());
}

export const redis = new Proxy({} as Redis, {
  get(_target, property) {
    const client = getClient();
    const value = Reflect.get(client, property, client);
    return typeof value === "function" ? value.bind(client) : value;
  },
});
