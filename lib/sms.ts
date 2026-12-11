// Pošiljanje SMS prek Twilio REST API (brez dodatnih knjižnic) in preverjanje podpisa Twilio.
import crypto from "node:crypto";

export function smsConfigured(): boolean {
  return Boolean(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_SMS_FROM);
}

// Slovenske mobilne številke (+386 30, 31, 40, 41, 49, 51, 64, 65, 68, 69, 70, 71).
const SI_MOBILE = /^\+386(30|31|40|41|49|51|64|65|68|69|70|71)\d{6}$/;
export function isSlovenianMobile(e164: string): boolean {
  return SI_MOBILE.test(e164);
}

export async function sendSms(to: string, body: string): Promise<{ ok: boolean; error?: string }> {
  if (!smsConfigured()) {
    console.log("[sms] Twilio ni nastavljen, SMS ni poslan:", { to: maskPhone(to), body });
    return { ok: false, error: "not_configured" };
  }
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
