import "./env.js"; // validate env first — throws if any var is missing
import { logger } from "./lib/logger.js";
import { redis } from "./lib/redis.js";
import { createWorker } from "./worker.js";

async function bootstrap(): Promise<void> {
  // 1. Env already validated by import above

  // 2. Wait for Redis to be ready
  await new Promise<void>((resolve) => {
    if (redis.status === "ready") return resolve();
    redis.once("ready", resolve);
    redis.once("connect", resolve);
  });

  logger.info("Redis ready");

  // 3. Initialise BullMQ worker
  const worker = createWorker();

  logger.info("🍜 Itadakimasu Worker running — queue: recipe-processing, concurrency: 5");

  // Graceful shutdown
  const shutdown = async (signal: string): Promise<void> => {
    logger.info({ signal }, "Shutting down worker");
    await worker.close();
    await redis.quit();
    process.exit(0);
  };

  process.on("SIGTERM", () => void shutdown("SIGTERM"));
  process.on("SIGINT", () => void shutdown("SIGINT"));
}

bootstrap().catch((err: unknown) => {
  logger.error({ err }, "Fatal worker startup error");
  process.exit(1);
});
