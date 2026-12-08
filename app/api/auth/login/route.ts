import { type NextRequest } from "next/server";
import {
  SESSION_COOKIE,
  checkRateLimit,
  clearRateLimit,
  expectedPin,
  sessionCookieOptions,
  signSession,
} from "@/lib/auth";

function clientKey(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || "local";
}

export async function POST(request: NextRequest) {
  const pin = expectedPin();
  if (!pin) {
    return Response.json(
      { error: "AUTH_PIN belum diatur di server." },
      { status: 500 },
    );
  }

  const key = clientKey(request);
  const limit = checkRateLimit(key);
  if (!limit.ok) {
    return Response.json(
      {
        error: `Terlalu banyak percobaan. Coba lagi dalam ${limit.retryAfterSec} detik.`,
      },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Permintaan tidak valid." }, { status: 400 });
  }

  const submitted =
    typeof body === "object" && body !== null
      ? String((body as { pin?: unknown }).pin ?? "").trim()
      : "";

  if (!submitted || submitted !== pin) {
    return Response.json({ error: "PIN salah." }, { status: 401 });
  }

  clearRateLimit(key);

  const response = Response.json({ ok: true });
  response.headers.append(
    "Set-Cookie",
    serializeCookie(SESSION_COOKIE, signSession(), sessionCookieOptions()),
  );
  return response;
}

function serializeCookie(
  name: string,
  value: string,
  options: ReturnType<typeof sessionCookieOptions>,
): string {
  const parts = [
    `${name}=${value}`,
    `Path=${options.path}`,
    `Max-Age=${options.maxAge}`,
    "HttpOnly",
    "SameSite=Lax",
  ];
  if (options.secure) parts.push("Secure");
  return parts.join("; ");
}
