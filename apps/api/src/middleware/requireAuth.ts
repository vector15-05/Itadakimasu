import type { Request, Response, NextFunction } from "express";
import { auth } from "../lib/auth.js";
import { logger } from "../lib/logger.js";

declare global {
  namespace Express {
    interface Locals {
      user: {
        id: string;
        email: string;
        name: string | null | undefined;
      };
    }
  }
}

export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const session = await auth.api.getSession({
      headers: req.headers as unknown as Headers,
    });

    if (!session?.user) {
      res.status(401).json({
        error: "Unauthorized",
        requestId: res.locals["requestId"] ?? "",
        statusCode: 401,
      });
      return;
    }

    res.locals["user"] = {
      id: session.user.id,
      email: session.user.email,
      name: session.user.name,
    };

    next();
  } catch (err) {
    logger.error({ err }, "requireAuth: session validation error");
    res.status(401).json({
      error: "Unauthorized",
      requestId: res.locals["requestId"] ?? "",
      statusCode: 401,
    });
  }
}
