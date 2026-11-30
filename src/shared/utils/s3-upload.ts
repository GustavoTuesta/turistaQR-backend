import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { randomUUID } from "node:crypto";
import path from "node:path";
import fs from "node:fs";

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

export async function saveToLocalStorage(options: UploadOptions): Promise<string> {
  const { buffer, originalName, mimeType, prefix = "recommendations" } = options;
  const ext = getExtensionFromMime(mimeType, originalName);
  const fileName = `${randomUUID()}.${ext}`;
  const uploadDir = path.resolve(process.cwd(), "uploads", prefix);

  await fs.promises.mkdir(uploadDir, { recursive: true });
  await fs.promises.writeFile(path.join(uploadDir, fileName), buffer);

  const baseUrl = process.env.PUBLIC_API_URL || process.env.API_BASE_URL || "";
  if (baseUrl) {
    return `${baseUrl.replace(/\/+$/, "")}/api/v1/recommendations/media/${fileName}`;
  }
  return `/api/v1/recommendations/media/${fileName}`;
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

export async function uploadMediaAsset(options: UploadOptions): Promise<string> {
  if (process.env.STORAGE_DRIVER === "local") {
    return saveToLocalStorage(options);
  }

  try {
    return await uploadToS3(options);
  } catch (error: any) {
    const isCredentialsError =
      error?.name === "CredentialsProviderError" ||
      error?.name === "NoCredentialsError" ||
      error?.name === "AccessDenied" ||
      error?.message?.includes("Could not load credentials") ||
      error?.code === "CredentialsError";

    if (isCredentialsError) {
      console.warn(`[s3-upload] S3 credentials unavailable (${error?.name || error?.message}), falling back to local disk storage.`);
      return saveToLocalStorage(options);
    }

    throw error;
  }
}
