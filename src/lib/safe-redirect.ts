/** Only same-origin paths ("/checkout"), never "//evil.com" or "/\\evil.com" or absolute URLs. */
export function safeCallbackPath(raw: unknown, fallback = "/"): string {
  if (typeof raw !== "string" || !raw.startsWith("/") || raw.startsWith("//") || raw.startsWith("/\\")) return fallback;
  return raw;
}
