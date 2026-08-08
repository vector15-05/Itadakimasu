import Redis from "ioredis";
import { env } from "../env.js";
import { logger } from "./logger.js";

let _redis: Redis | null = null;

export function getRedis(): Redis {
  if (_redis) return _redis;

  _redis = new Redis(env.REDIS_URL, {
    maxRetriesPerRequest: null, // required for BullMQ
    enableReadyCheck: false,
  });

  _redis.on("error", (err: Error) => {
    logger.error({ err }, "Redis connection error");
    process.exit(1);
  });

  _redis.on("connect", () => {
    logger.info("Redis connected");
  });

  return _redis;
}

export const redis = getRedis();
