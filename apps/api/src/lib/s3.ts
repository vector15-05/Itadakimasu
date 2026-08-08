import { S3Client, PutObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { env } from "../env.js";

export const s3Client = new S3Client({
  region: env.AWS_REGION,
  credentials: {
    accessKeyId: env.AWS_ACCESS_KEY_ID,
    secretAccessKey: env.AWS_SECRET_ACCESS_KEY,
  },
});

const S3_KEY_PATTERN = /^users\/[^/]+\/uploads\/[^/]+\/[^/]+$/;

export function validateS3Key(key: string): boolean {
  return S3_KEY_PATTERN.test(key);
}

/**
 * Generate a presigned PUT URL for uploading an object to S3.
 * Expires in 300 seconds.
 */
export async function presignUpload(
  s3Key: string,
  contentType: string
): Promise<string> {
  const command = new PutObjectCommand({
    Bucket: env.S3_BUCKET_NAME,
    Key: s3Key,
    ContentType: contentType,
  });
  return getSignedUrl(s3Client, command, { expiresIn: 300 });
}

/**
 * Generate a presigned GET URL for reading an object from S3.
 * Expires in 120 seconds (worker use only).
 */
export async function presignDownload(s3Key: string): Promise<string> {
  const command = new GetObjectCommand({
    Bucket: env.S3_BUCKET_NAME,
    Key: s3Key,
  });
  return getSignedUrl(s3Client, command, { expiresIn: 120 });
}
