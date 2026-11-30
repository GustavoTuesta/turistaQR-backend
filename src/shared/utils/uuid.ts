const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Validates whether a given string is a valid RFC 4122 UUID.
 * Prevents PostgreSQL / Prisma casting crashes when checking slug vs uuid.
 */
export function isUuid(value: string): boolean {
  return typeof value === "string" && UUID_REGEX.test(value);
}
