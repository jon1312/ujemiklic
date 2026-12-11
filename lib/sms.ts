// Pošiljanje SMS prek Vonage ali Twilio REST API (brez dodatnih knjižnic) in preverjanje podpisa Twilio.
// Če je nastavljen VONAGE_API_KEY, se uporabi Vonage, sicer Twilio.
import crypto from "node:crypto";

function vonageConfigured(): boolean {
  return Boolean(process.env.VONAGE_API_KEY && process.env.VONAGE_API_SECRET && process.env.SMS_FROM);
}
function twilioConfigured(): boolean {
  return Boolean(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_SMS_FROM);
}
export function smsProvider(): "vonage" | "twilio" | null {
  if (process.env.VONAGE_API_KEY) return vonageConfigured() ? "vonage" : null;
  return twilioConfigured() ? "twilio" : null;
}
export function smsConfigured(): boolean {
  return smsProvider() !== null;
}

// Slovenske mobilne številke (+386 30, 31, 40, 41, 49, 51, 64, 65, 68, 69, 70, 71).
const SI_MOBILE = /^\+386(30|31|40|41|49|51|64|65|68|69|70|71)\d{6}$/;
export function isSlovenianMobile(e164: string): boolean {
  return SI_MOBILE.test(e164);
}

/**
 * SMS z znaki č/š/ž se pošlje kot Unicode (70 znakov na del), brez njih pa kot GSM (160 znakov na del).
 * Zato šumnike in posebne znake zamenjamo, kar SMS pogosto poceni za 2–3-krat. Izklop: SMS_KEEP_DIACRITICS=1.
 */
export function toGsm(text: string): string {
  if (process.env.SMS_KEEP_DIACRITICS === "1") return text;
  return text
    .replace(/€/g, "EUR")
    .replace(/[–—]/g, "-")
    .replace(/[„“”»«]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/…/g, "...")
    .replace(/đ/g, "d").replace(/Đ/g, "D")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\x20-\x7E\n]/g, "");
}

export async function sendSms(to: string, rawBody: string, from?: string): Promise<{ ok: boolean; error?: string }> {
  const body = toGsm(rawBody);
  const provider = smsProvider();
  if (!provider) {
    console.log("[sms] ponudnik SMS ni nastavljen, SMS ni poslan:", { to: maskPhone(to), body });
    return { ok: false, error: "not_configured" };
  }
  if (provider === "vonage") return sendVonage(to, body, from);
  const sid = process.env.TWILIO_ACCOUNT_SID!;
  const token = process.env.TWILIO_AUTH_TOKEN!;
  try {
    const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
      method: "POST",
      headers: {
        Authorization: "Basic " + Buffer.from(`${sid}:${token}`).toString("base64"),
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({ To: to, From: process.env.TWILIO_SMS_FROM!, Body: body }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      const text = await res.text();
      console.error("[sms] napaka Twilio", res.status, text.slice(0, 300));
      return { ok: false, error: `twilio_${res.status}` };
    }
    return { ok: true };
  } catch (e) {
    console.error("[sms] izjema", e);
    return { ok: false, error: "exception" };
  }
}

/** Vonage SMS API (https://rest.nexmo.com/sms/json). Številka brez "+", type=unicode zaradi č/š/ž. */
async function sendVonage(to: string, body: string, from?: string): Promise<{ ok: boolean; error?: string }> {
  const key = process.env.VONAGE_API_KEY!;
  const secret = process.env.VONAGE_API_SECRET!;
  try {
    const res = await fetch("https://rest.nexmo.com/sms/json", {
      method: "POST",
      headers: {
        Authorization: "Basic " + Buffer.from(`${key}:${secret}`).toString("base64"),
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        from: (from || process.env.SMS_FROM!).replace(/^\+/, ""),
        to: to.replace(/^\+/, ""),
        text: body,
        type: /[^\x00-\x7F]/.test(body) ? "unicode" : "text",
      }),
      signal: AbortSignal.timeout(8000),
    });
    const data = (await res.json().catch(() => ({}))) as { messages?: { status?: string; "error-text"?: string }[] };
    const failed = (data.messages || []).find((m) => m.status !== "0");
    if (!res.ok || !data.messages?.length || failed) {
      console.error("[sms] napaka Vonage", res.status, failed?.status, failed?.["error-text"]);
      return { ok: false, error: `vonage_${failed?.status || res.status}` };
    }
    return { ok: true };
  } catch (e) {
    console.error("[sms] izjema Vonage", e);
    return { ok: false, error: "exception" };
  }
}

/** Preveri X-Twilio-Signature (HMAC-SHA1 nad URL + urejenimi parametri). */
export function validTwilioSignature(url: string, params: Record<string, string>, signature: string | null): boolean {
  const token = process.env.TWILIO_AUTH_TOKEN;
  if (!token || !signature) return false;
  const data = url + Object.keys(params).sort().map((k) => k + params[k]).join("");
  const expected = crypto.createHmac("sha1", token).update(Buffer.from(data, "utf-8")).digest("base64");
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function maskPhone(p: string): string {
  return p.length > 6 ? p.slice(0, 6) + "***" + p.slice(-2) : "***";
}
