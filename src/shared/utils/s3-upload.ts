import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { randomUUID } from "node:crypto";
import path from "node:path";

const S3_BUCKET = process.env.S3_BUCKET_NAME || "turistaqr-assets-574317420991";
const AWS_REGION = process.env.AWS_REGION || "us-east-1";

export const s3Client = new S3Client({
  region: AWS_REGION,
});

export interface UploadOptions {
  buffer: Buffer;
  originalName?: string;
  mimeType: string;
  prefix?: string;
}

export function getExtensionFromMime(mimeType: string, originalName?: string): string {
  if (originalName) {
    const ext = path.extname(originalName).toLowerCase().replace(/^\./, "");
    if (["jpg", "jpeg", "png", "webp"].includes(ext)) {
      return ext === "jpeg" ? "jpg" : ext;
    }
  }

  switch (mimeType) {
    case "image/png":
      return "png";
    case "image/webp":
      return "webp";
    case "image/jpeg":
    default:
      return "jpg";
  }
}

export async function uploadToS3(options: UploadOptions): Promise<string> {
  const { buffer, originalName, mimeType, prefix = "recommendations" } = options;
  const ext = getExtensionFromMime(mimeType, originalName);
  const key = `${prefix.replace(/\/+$/, "")}/${randomUUID()}.${ext}`;

  const command = new PutObjectCommand({
    Bucket: S3_BUCKET,
    Key: key,
    Body: buffer,
    ContentType: mimeType,
  });

  await s3Client.send(command);

  return `https://${S3_BUCKET}.s3.${AWS_REGION}.amazonaws.com/${key}`;
}
