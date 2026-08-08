import type { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";
import { logger } from "../lib/logger.js";
import { env } from "../env.js";

export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction
): void {
  const requestId = (res.locals["requestId"] as string | undefined) ?? "";

  if (err instanceof ZodError) {
    res.status(400).json({
      error: "Validation error",
      fields: err.flatten().fieldErrors,
      requestId,
      statusCode: 400,
    });
    return;
  }

  if (err instanceof Error) {
    logger.error(
      { err, requestId, path: req.path, method: req.method },
      "Unhandled error"
    );
  }

  const message =
    env.NODE_ENV === "production" ? "Internal server error" : String(err);

  res.status(500).json({
    error: message,
    requestId,
    statusCode: 500,
  });
}
