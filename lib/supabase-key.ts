export type KeyKind = "secret" | "publishable" | "unknown";

function decodeJwtRole(token: string): string | null {
  const segments = token.split(".");
  if (segments.length < 2) return null;
  try {
    const payload = Buffer.from(
      segments[1].replace(/-/g, "+").replace(/_/g, "/"),
      "base64",
    ).toString("utf8");
    const parsed = JSON.parse(payload) as { role?: string };
    return parsed.role ?? null;
  } catch {
    return null;
  }
}

export function classifySupabaseKey(key: string | undefined | null): KeyKind {
  const value = key?.trim();
  if (!value) return "unknown";

  if (value.startsWith("sb_secret_")) return "secret";
  if (value.startsWith("sb_publishable_")) return "publishable";

  if (value.startsWith("eyJ")) {
    const role = decodeJwtRole(value);
    if (role === "service_role") return "secret";
    if (role === "anon") return "publishable";
  }

  return "unknown";
}
