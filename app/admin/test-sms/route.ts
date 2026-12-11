// Testni SMS iz /admin (piškotek admina velja samo za pot /admin, zato je ta route tukaj).
import { cookies } from "next/headers";
import { ADMIN_COOKIE, adminToken, safeEqual } from "@/lib/adminAuth";
import { normalizePhone } from "@/lib/businesses";
import { sendSms } from "@/lib/sms";
import { rateLimited, clientIp } from "@/lib/rateLimit";

export async function POST(req: Request) {
  const back = new URL("/admin", req.url);
  const token = adminToken();
  const c = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!token || !c || !safeEqual(c, token)) return new Response("Forbidden", { status: 403 });
  if (rateLimited(`testsms:${clientIp(req)}`, 5, 60 * 60_000)) {
    back.searchParams.set("sms", "omejitev");
    return Response.redirect(back, 303);
  }
  const form = await req.formData();
  const to = normalizePhone(String(form.get("to") || process.env.OWNER_PHONE || ""));
  if (!/^\+\d{8,15}$/.test(to)) {
    back.searchParams.set("sms", "napacna_stevilka");
    return Response.redirect(back, 303);
  }
  const r = await sendSms(to, "UjemiKlic: testni SMS deluje. Šumniki: č š ž ✓");
  back.searchParams.set("sms", r.ok ? "ok" : r.error || "napaka");
  return Response.redirect(back, 303);
}
