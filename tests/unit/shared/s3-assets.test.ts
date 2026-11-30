import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { getAssetUrl, S3_DEFAULT_BASE_URL } from "../../../src/shared/utils/s3-assets.js";

describe("S3 Asset Helper (Task 3.2)", () => {
  const originalEnv = process.env.S3_BASE_URL;

  beforeEach(() => {
    delete process.env.S3_BASE_URL;
  });

  afterEach(() => {
    if (originalEnv !== undefined) {
      process.env.S3_BASE_URL = originalEnv;
    } else {
      delete process.env.S3_BASE_URL;
    }
  });

  it("should map asset key to active S3 bucket URL by default", () => {
    const url = getAssetUrl("atractivos/plaza-mayor.jpg");
    expect(url).toBe("https://turistaqr-assets-574317420991.s3.us-east-1.amazonaws.com/atractivos/plaza-mayor.jpg");
  });

  it("should handle leading slashes cleanly", () => {
    const url = getAssetUrl("/atractivos/plaza-mayor.jpg");
    expect(url).toBe("https://turistaqr-assets-574317420991.s3.us-east-1.amazonaws.com/atractivos/plaza-mayor.jpg");
  });

  it("should use S3_BASE_URL environment variable when set", () => {
    process.env.S3_BASE_URL = "https://custom-cdn.turistaqr.com";
    const url = getAssetUrl("gastronomia/ceviche.jpg");
    expect(url).toBe("https://custom-cdn.turistaqr.com/gastronomia/ceviche.jpg");
  });

  it("should return relative /images/... URL when fallbackToRelative is true", () => {
    const url = getAssetUrl("atractivos/huaca-pucllana.jpg", { fallbackToRelative: true });
    expect(url).toBe("/images/atractivos/huaca-pucllana.jpg");
  });

  it("should not duplicate /images prefix when fallbackToRelative is true and path already starts with images/", () => {
    const url = getAssetUrl("images/atractivos/huaca-pucllana.jpg", { fallbackToRelative: true });
    expect(url).toBe("/images/atractivos/huaca-pucllana.jpg");
  });

  it("should return existing absolute HTTP/HTTPS URLs untouched", () => {
    const external = "https://images.unsplash.com/photo-12345";
    expect(getAssetUrl(external)).toBe(external);
    expect(getAssetUrl(external, { fallbackToRelative: true })).toBe(external);
  });
});
