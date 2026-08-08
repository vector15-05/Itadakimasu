import "./env.js"; // validate env first — throws if any var is missing
import { env } from "./env.js";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import { toNodeHandler } from "better-auth/node";
import { logger } from "./lib/logger.js";
import { redis } from "./lib/redis.js";
import { auth } from "./lib/auth.js";
import { requestIdMiddleware } from "./middleware/requestId.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { uploadRouter } from "./routes/upload.js";
import { recipesRouter } from "./routes/recipes.js";
import { publicRouter } from "./routes/public.js";
import { substituteRouter } from "./routes/substitute.js";

async function bootstrap(): Promise<void> {
  // 1. Env already validated by the import above

  // 2. Redis is initialised on import (singleton); wait for ready
  await new Promise<void>((resolve) => {
    if (redis.status === "ready") return resolve();
    redis.once("ready", resolve);
    redis.once("connect", resolve);
  });

  // 3. Create Express app
  const app = express();

  // ─── Middleware ──────────────────────────────────────────────────────────────

  // CORS — allow origin from BETTER_AUTH_URL, credentials: true
  app.use(
    cors({
      origin: env.BETTER_AUTH_URL,
      credentials: true,
    })
  );

  // Helmet security headers
  app.use(helmet());

  // Request ID (must come before rate limiter so requestId is available in error logs)
  app.use(requestIdMiddleware);

  // JSON body limit 32kb — images never sent through body
  app.use(express.json({ limit: "32kb" }));

  // Global rate limiter: 200 req / 15 min per IP
  const globalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 200,
    standardHeaders: "draft-7",
    legacyHeaders: false,
  });
  app.use(globalLimiter);

  // Strict auth rate limiter: 10 req / 15 min per IP
  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: "draft-7",
    legacyHeaders: false,
  });

  // ─── Better-Auth handler ─────────────────────────────────────────────────────
  // Mount Better-Auth at /api/auth/* with strict rate limiter
  app.all("/api/auth/*", authLimiter, toNodeHandler(auth));

  // ─── Routes ──────────────────────────────────────────────────────────────────

  app.use("/api/upload", uploadRouter);
  app.use("/api/recipes", recipesRouter);
  app.use("/api/r", publicRouter);
  app.use("/api/substitute", substituteRouter);

  // 404 catch-all
  app.use((_req, res) => {
    res.status(404).json({ error: "Not found", statusCode: 404 });
  });

  // Global error handler (4-argument signature)
  app.use(errorHandler);

  // ─── Start listening ─────────────────────────────────────────────────────────
  app.listen(env.PORT, () => {
    logger.info(
      { port: env.PORT, env: env.NODE_ENV },
      `🍜 Itadakimasu API listening on port ${env.PORT}`
    );
  });
}

bootstrap().catch((err: unknown) => {
  logger.error({ err }, "Fatal startup error");
  process.exit(1);
});
