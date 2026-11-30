export const S3_DEFAULT_BASE_URL =
  "https://turistaqr-assets-574317420991.s3.us-east-1.amazonaws.com";

export interface AssetUrlOptions {
  fallbackToRelative?: boolean;
}

/**
 * Maps asset key or path to active Amazon S3 bucket URL with fallback to relative `/images/...`.
 */
export function getAssetUrl(
  pathOrKey: string,
  options: AssetUrlOptions = {}
): string {
  if (!pathOrKey) return "";

  // If already an absolute HTTP or HTTPS URL, leave untouched
  if (/^https?:\/\//i.test(pathOrKey)) {
    return pathOrKey;
  }

  // Strip leading slashes
  const cleanPath = pathOrKey.replace(/^\/+/, "");

  if (options.fallbackToRelative) {
    if (cleanPath.startsWith("images/")) {
      return `/${cleanPath}`;
    }
    return `/images/${cleanPath}`;
  }

  const baseUrl = (process.env.S3_BASE_URL || S3_DEFAULT_BASE_URL).replace(/\/+$/, "");
  return `${baseUrl}/${cleanPath}`;
}
