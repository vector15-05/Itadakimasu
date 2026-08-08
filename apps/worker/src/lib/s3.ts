import { S3Client, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { env } from "../env.js";

export const s3Client = new S3Client({
  region: env.AWS_REGION,
  credentials: {
    accessKeyId: env.AWS_ACCESS_KEY_ID,
    secretAccessKey: env.AWS_SECRET_ACCESS_KEY,
  },
});

/**
 * Generate a presigned GET URL for fetching an image from S3.
 * Expiry: 120 seconds.
 */
export async function presignDownload(s3Key: string): Promise<string> {
  const command = new GetObjectCommand({
    Bucket: env.S3_BUCKET_NAME,
    Key: s3Key,
  });
  return getSignedUrl(s3Client, command, { expiresIn: 120 });
}

/**
 * Fetch image bytes from S3 via presigned GET URL and return as base64.
 */
export async function fetchImageAsBase64(
  s3Key: string
): Promise<{ base64: string; mimeType: string }> {
  const url = await presignDownload(s3Key);
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(
      `Failed to fetch image from S3: ${response.status} ${response.statusText}`
    );
  }

  const contentType = response.headers.get("content-type") ?? "image/jpeg";
  const arrayBuffer = await response.arrayBuffer();
  const base64 = Buffer.from(arrayBuffer).toString("base64");

  return { base64, mimeType: contentType.split(";")[0]?.trim() ?? "image/jpeg" };
}
