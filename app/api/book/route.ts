import { getBusiness, normalizePhone } from "@/lib/businesses";
import { slotsFor, nowInLjubljana, addDays, formatDateSl } from "@/lib/time";
import { saveRecord } from "@/lib/store";
import { sendSms, isSlovenianMobile } from "@/lib/sms";
import { rateLimited, clientIp } from "@/lib/rateLimit";

export async function POST(req: Request) {
  let d: Record<string, unknown>;
  try {
    d = await req.json();
  } catch {
    return Response.json({ error: "Neveljavna zahteva." }, { status: 400 });
  }
  if (d.website) return Response.json({ ok: true }); // past za robote
  const b = getBusiness(String(d.slug || ""));
  if (!b) return Response.json({ error: "Podjetje ne obstaja." }, { status: 404 });
  if (rateLimited(`book:${clientIp(req)}`, 5, 60 * 60_000))
    return Response.json({ error: `Preveč zahtev. Pokličite nas na ${b.phone}.` }, { status: 429 });

  const name = String(d.name || "").trim().slice(0, 80);
  const phone = normalizePhone(String(d.phone || ""));
  const note = String(d.note || "").trim().slice(0, 300);
  const date = String(d.date || "");
  const time = String(d.time || "");
  const service = b.services.find((s) => s.name === d.service);

  if (name.length < 2) return Response.json({ error: "Vpišite ime." }, { status: 400 });
  if (!/^\+\d{8,15}$/.test(phone)) return Response.json({ error: "Vpišite veljavno telefonsko številko." }, { status: 400 });
  if (!service) return Response.json({ error: "Izberite storitev." }, { status: 400 });
  if (d.consent !== true) return Response.json({ error: "Potrebno je soglasje za obdelavo podatkov." }, { status: 400 });
  const now = nowInLjubljana();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < now.date || date > addDays(now.date, 60))
    return Response.json({ error: "Izberite datum v naslednjih 60 dneh." }, { status: 400 });
  if (!slotsFor(b, date, service.durationMin, now).includes(time))
    return Response.json({ error: "Izbrani čas ni na voljo. Izberite drug termin." }, { status: 400 });

  if (b.demo) return Response.json({ ok: true, demo: true });

  const when = `${formatDateSl(date)} ob ${time}`;
  await saveRecord("booking", { business: b.slug, name, phone, service: service.name, date, time, note });

  if (b.notifyPhone)
    await sendSms(b.notifyPhone, `Nova zahteva za termin: ${name}, ${phone}\n${service.name}\n${when}${note ? `\nOpomba: ${note}` : ""}`);
  if (isSlovenianMobile(phone))
    await sendSms(phone, `${b.name}: prejeli smo vašo zahtevo za termin (${service.name}, ${when}). Termin vam potrdimo s SMS. Hvala!`, b.smsFrom);

  return Response.json({ ok: true });
}
