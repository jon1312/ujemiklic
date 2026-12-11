// Twilio "A call comes in" webhook.
// Podjetje nastavi preusmeritev neodgovorjenih klicev (**61*<Twilio številka>#) na Twilio številko.
// Ko klic pride sem, klicatelju pošljemo SMS s povezavo za rezervacijo in klic zabeležimo.
import { findBusinessByNumber, normalizePhone } from "@/lib/businesses";
import { sendSms, isSlovenianMobile, validTwilioSignature, maskPhone } from "@/lib/sms";
import { saveRecord } from "@/lib/store";
import { rateLimited } from "@/lib/rateLimit";
import { baseUrl } from "@/lib/site";

const xml = (body: string) =>
  new Response(`<?xml version="1.0" encoding="UTF-8"?><Response>${body}</Response>`, {
    headers: { "Content-Type": "text/xml; charset=utf-8" },
  });
const esc = (s: string) => s.replace(/[<>&"']/g, (c) => `&#${c.charCodeAt(0)};`);

export async function POST(req: Request) {
  const params: Record<string, string> = {};
  try {
    const form = await req.formData();
    form.forEach((v, k) => (params[k] = String(v)));
  } catch {
    return new Response("Bad Request", { status: 400 });
  }

  const u = new URL(req.url);
  const publicUrl = baseUrl(req) + u.pathname + u.search;
  if (!validTwilioSignature(publicUrl, params, req.headers.get("x-twilio-signature"))) {
    console.warn("[twilio] neveljaven podpis");
    return new Response("Forbidden", { status: 403 });
  }

  const to = normalizePhone(params.To || "");
  const from = normalizePhone(params.From || "");
  const b = findBusinessByNumber(to);
  if (!b) {
    console.warn("[twilio] ni podjetja za številko", to);
    return xml(`<Reject reason="busy"/>`);
  }

  const mobile = isSlovenianMobile(from);
  // Isti klicatelj dobi največ en SMS na 6 ur (prepreči spam ob večkratnem klicanju).
  const shouldSms = mobile && !rateLimited(`missed:${b.slug}:${from}`, 1, 6 * 3600_000);
  let smsSent = false;
  if (shouldSms) {
    const link = `${baseUrl(req)}/s/${b.slug}`;
    const r = await sendSms(
      from,
      `Pozdravljeni, tukaj ${b.name}. Žal se trenutno ne moremo oglasiti. Termin lahko rezervirate tukaj: ${link} ali pa vas pokličemo nazaj takoj, ko bo mogoče.`,
    );
    smsSent = r.ok;
  }
  await saveRecord("missed", { business: b.slug, caller: from, smsSent, callSid: params.CallSid || "" });
  if (b.notifyOwnerOnMissedCall && b.notifyPhone)
    await sendSms(b.notifyPhone, `Zgrešen klic: ${from || "skrita številka"}${smsSent ? " (poslan SMS s povezavo)" : ""}`);
  console.log("[twilio] zgrešen klic", b.slug, maskPhone(from), { smsSent });

  if (b.greetingAudioUrl) return xml(`<Play>${esc(b.greetingAudioUrl)}</Play><Hangup/>`);
  return xml(`<Reject reason="busy"/>`);
}
