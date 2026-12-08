import { describe, expect, it } from "vitest";
import { classifySupabaseKey } from "../supabase-key";

function fakeJwt(role: string): string {
  const encode = (value: object) =>
    Buffer.from(JSON.stringify(value))
      .toString("base64")
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
  return `${encode({ alg: "HS256", typ: "JWT" })}.${encode({ role })}.sig`;
}

describe("classifySupabaseKey", () => {
  it("mengenali secret key baru", () => {
    expect(classifySupabaseKey("sb_secret_abc123")).toBe("secret");
  });

  it("mengenali publishable key baru", () => {
    expect(classifySupabaseKey("sb_publishable_abc123")).toBe("publishable");
  });

  it("mengenali legacy service_role dari JWT", () => {
    expect(classifySupabaseKey(fakeJwt("service_role"))).toBe("secret");
  });

  it("mengenali legacy anon dari JWT", () => {
    expect(classifySupabaseKey(fakeJwt("anon"))).toBe("publishable");
  });

  it("mengembalikan unknown untuk nilai kosong atau asing", () => {
    expect(classifySupabaseKey(undefined)).toBe("unknown");
    expect(classifySupabaseKey("")).toBe("unknown");
    expect(classifySupabaseKey("   ")).toBe("unknown");
    expect(classifySupabaseKey("bukan-key")).toBe("unknown");
  });

  it("tidak crash untuk JWT rusak", () => {
    expect(classifySupabaseKey("eyJrusak.bukan.valid")).toBe("unknown");
  });
});
