import crypto from "node:crypto";

export const ADMIN_COOKIE = "uk_admin";

/** Vrednost piškotka = HMAC gesla (geslo samo se nikoli ne shrani v brskalnik). */
export function adminToken(): string | null {
  const key = process.env.ADMIN_KEY;
  if (!key || key.length < 12) return null;
  return crypto.createHmac("sha256", key).update("ujemiklic-admin-v1").digest("hex");
}

export function safeEqual(a: string, b: string): boolean {
  const x = crypto.createHash("sha256").update(a).digest();
  const y = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(x, y);
}
