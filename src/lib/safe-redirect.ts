/** Accept only same-site relative paths for post-login redirects. */
export function safeNext(value: unknown, fallback = "/account"): string {
  const v = typeof value === "string" ? value : "";
  if (!v.startsWith("/") || v.startsWith("//") || v.startsWith("/\\") || v.includes("://")) return fallback;
  if (v.startsWith("/login") || v.startsWith("/register")) return fallback;
  return v.slice(0, 300);
}
