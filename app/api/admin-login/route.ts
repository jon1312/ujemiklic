import { ADMIN_COOKIE, adminToken, safeEqual } from "@/lib/adminAuth";
import { rateLimited, clientIp } from "@/lib/rateLimit";

export async function POST(req: Request) {
  const form = await req.formData();
  const key = String(form.get("key") || "");
  const token = adminToken();
  const back = new URL("/admin", req.url);
  if (rateLimited(`admin:${clientIp(req)}`, 10, 15 * 60_000) || !token || !safeEqual(key, process.env.ADMIN_KEY!)) {
    back.searchParams.set("napaka", "1");
    return Response.redirect(back, 303);
  }
  const res = Response.redirect(back, 303);
  const headers = new Headers(res.headers);
  headers.append("Set-Cookie", `${ADMIN_COOKIE}=${token}; Path=/admin; HttpOnly; Secure; SameSite=Strict; Max-Age=${60 * 60 * 24 * 30}`);
  return new Response(null, { status: 303, headers });
}
