import { normalizePhone } from "@/lib/businesses";
import { saveRecord } from "@/lib/store";
import { sendSms } from "@/lib/sms";
import { rateLimited, clientIp } from "@/lib/rateLimit";

export async function POST(req: Request) {
  let d: Record<string, unknown>;
  try {
    d = await req.json();
  } catch {
    return Response.json({ error: "Neveljavna zahteva." }, { status: 400 });
  }
  if (d.website) return Response.json({ ok: true }); // past za robote
  if (rateLimited(`lead:${clientIp(req)}`, 5, 60 * 60_000))
    return Response.json({ error: "Preveč zahtev. Poskusite kasneje." }, { status: 429 });

  const name = String(d.name || "").trim().slice(0, 80);
  const company = String(d.company || "").trim().slice(0, 120);
  const phone = normalizePhone(String(d.phone || ""));
  const email = String(d.email || "").trim().slice(0, 120);
  const message = String(d.message || "").trim().slice(0, 1000);
  const plan = String(d.plan || "").slice(0, 20);

  if (name.length < 2) return Response.json({ error: "Vpišite ime." }, { status: 400 });
  if (!/^\+\d{8,15}$/.test(phone)) return Response.json({ error: "Vpišite veljavno telefonsko številko." }, { status: 400 });
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return Response.json({ error: "E-naslov ni veljaven." }, { status: 400 });
  if (d.consent !== true) return Response.json({ error: "Potrebno je soglasje za obdelavo podatkov." }, { status: 400 });

  await saveRecord("lead", { name, company, phone, email, message, plan });
  if (process.env.OWNER_PHONE)
    await sendSms(process.env.OWNER_PHONE, `Novo povpraševanje UjemiKlic: ${name}${company ? ` (${company})` : ""}, ${phone}${plan ? `, paket: ${plan}` : ""}`);
  return Response.json({ ok: true });
}
