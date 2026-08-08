import { Router } from "express";
import { z } from "zod";
import { nanoid } from "nanoid";
import { requireAuth } from "../middleware/requireAuth.js";
import { presignUpload } from "../lib/s3.js";
import { logger } from "../lib/logger.js";

const router = Router();

const ALLOWED_CONTENT_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
] as const;

const PresignBodySchema = z.object({
  filename: z
    .string()
    .min(1)
    .max(256)
    .transform((f) =>
      // Strip path separators, truncate to 128 chars
      f.replace(/[/\\]/g, "_").slice(0, 128)
    ),
  contentType: z.enum(ALLOWED_CONTENT_TYPES),
});

router.post(
  "/presign",
  requireAuth,
  async (req, res, next): Promise<void> => {
    try {
      const { filename, contentType } = PresignBodySchema.parse(req.body);
      const userId = res.locals["user"].id;

      const s3Key = `users/${userId}/uploads/${nanoid(16)}/${filename}`;
      const uploadUrl = await presignUpload(s3Key, contentType);

      logger.info(
        { requestId: res.locals["requestId"], userId, s3Key },
        "Generated presigned upload URL"
      );

      res.status(200).json({ uploadUrl, s3Key });
    } catch (err) {
      next(err);
    }
  }
);

export { router as uploadRouter };
