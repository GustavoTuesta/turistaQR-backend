import { describe, it, expect, vi, beforeEach } from "vitest";
import { uploadToS3, getExtensionFromMime, s3Client } from "../../../src/shared/utils/s3-upload.js";
import { PutObjectCommand } from "@aws-sdk/client-s3";

describe("S3 Upload Utility (src/shared/utils/s3-upload.ts)", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe("getExtensionFromMime", () => {
    it("should return correct extension for standard image mimes", () => {
      expect(getExtensionFromMime("image/png")).toBe("png");
      expect(getExtensionFromMime("image/webp")).toBe("webp");
      expect(getExtensionFromMime("image/jpeg")).toBe("jpg");
    });

    it("should respect original file extension when valid", () => {
      expect(getExtensionFromMime("image/jpeg", "vacation.jpeg")).toBe("jpg");
      expect(getExtensionFromMime("image/png", "photo.png")).toBe("png");
      expect(getExtensionFromMime("image/webp", "landmark.webp")).toBe("webp");
    });

    it("should fallback to mime extension when original filename has no or invalid extension", () => {
      expect(getExtensionFromMime("image/png", "file-without-extension")).toBe("png");
      expect(getExtensionFromMime("image/webp", "document.pdf")).toBe("webp");
    });
  });

  describe("uploadToS3", () => {
    it("should send PutObjectCommand and return public S3 URL", async () => {
      const sendSpy = vi.spyOn(s3Client, "send").mockResolvedValue({} as any);

      const buffer = Buffer.from("test image data");
      const url = await uploadToS3({
        buffer,
        originalName: "bridge.png",
        mimeType: "image/png",
        prefix: "recommendations",
      });

      expect(sendSpy).toHaveBeenCalledTimes(1);
      const command = sendSpy.mock.calls[0][0];
      expect(command).toBeInstanceOf(PutObjectCommand);
      expect(command.input.Bucket).toBe("turistaqr-assets-574317420991");
      expect(command.input.Key).toMatch(/^recommendations\/[a-f0-9-]+\.png$/);
      expect(command.input.ContentType).toBe("image/png");
      expect(command.input.Body).toBe(buffer);

      expect(url).toMatch(/^https:\/\/turistaqr-assets-574317420991\.s3\.[a-z0-9-]+\.amazonaws\.com\/recommendations\/[a-f0-9-]+\.png$/);
    });

    it("should propagate errors if S3 client send rejects", async () => {
      vi.spyOn(s3Client, "send").mockRejectedValue(new Error("AWS Credentials Denied"));

      await expect(
        uploadToS3({
          buffer: Buffer.from("test"),
          mimeType: "image/jpeg",
        })
      ).rejects.toThrow("AWS Credentials Denied");
    });
  });
});
