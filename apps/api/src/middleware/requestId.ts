import type { Request, Response, NextFunction } from "express";
import { nanoid } from "nanoid";

declare global {
  namespace Express {
    interface Locals {
      requestId: string;
    }
  }
}

export function requestIdMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const id = nanoid(10);
  res.locals["requestId"] = id;
  res.setHeader("X-Request-ID", id);
  next();
}
