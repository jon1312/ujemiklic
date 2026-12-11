// Twilio "A call comes in" webhook.
// Podjetje nastavi preusmeritev neodgovorjenih klicev (**61*<Twilio številka>#) na Twilio številko.
// Ko klic pride sem, klicatelju pošljemo SMS s povezavo za rezervacijo in klic zabeležimo.
import { validTwilioSignature } from "@/lib/sms";
import { after } from "next/server";
import { handleMissedCall } from "@/lib/missedCall";
import { findBusinessByNumber } from "@/lib/businesses";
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

  const b = findBusinessByNumber(params.To || "");
  if (!b) return xml(`<Reject reason="busy"/>`);
  after(() => handleMissedCall(req, params.To || "", params.From || "", params.CallSid || ""));

  if (b.greetingAudioUrl) return xml(`<Play>${esc(b.greetingAudioUrl)}</Play><Hangup/>`);
  return xml(`<Reject reason="busy"/>`);
}
