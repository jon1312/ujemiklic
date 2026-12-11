// Skupna logika za zgrešen klic (Twilio in Vonage): SMS klicatelju, zapis v shrambo, obvestilo lastniku.
import { findBusinessByNumber, normalizePhone, type Business } from "@/lib/businesses";
import { sendSms, isSlovenianMobile, maskPhone } from "@/lib/sms";
import { saveRecord } from "@/lib/store";
import { rateLimited } from "@/lib/rateLimit";
import { baseUrl } from "@/lib/site";

export async function handleMissedCall(
  req: Request,
  rawTo: string,
  rawFrom: string,
  callId: string,
): Promise<Business | null> {
  const to = normalizePhone(rawTo);
  const from = normalizePhone(rawFrom);
  const b = findBusinessByNumber(to);
  if (!b) {
    console.warn("[klic] ni podjetja za številko", to);
    return null;
  }
  const mobile = isSlovenianMobile(from);
  // Isti klicatelj dobi največ en SMS na 6 ur (prepreči spam ob večkratnem klicanju).
  const shouldSms = mobile && !rateLimited(`missed:${b.slug}:${from}`, 1, 6 * 3600_000);
  let smsSent = false;
  if (shouldSms) {
    const link = `${baseUrl(req)}/s/${b.slug}`;
    const r = await sendSms(
      from,
      // Kratko, da gre v 1 SMS (160 znakov): kratek slug pomeni cenejši SMS.
      `${b.name}: zdaj se ne moremo oglasiti. Termin rezervirajte tu: ${link} Poklicemo vas nazaj.`,
      b.smsFrom,
    );
    smsSent = r.ok;
  }
  await saveRecord("missed", { business: b.slug, caller: from, smsSent, callSid: callId });
  if (b.notifyOwnerOnMissedCall && b.notifyPhone)
    await sendSms(b.notifyPhone, `Zgrešen klic: ${from || "skrita številka"}${smsSent ? " (poslan SMS s povezavo)" : ""}`);
  console.log("[klic] zgrešen klic", b.slug, maskPhone(from), { smsSent });
  return b;
}
