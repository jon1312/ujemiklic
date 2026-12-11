// Vonage "Answer URL" webhook za številko, na katero salon preusmeri neodgovorjene klice (**61*<številka>#).
// V Vonage nastavitvah aplikacije: Answer URL = https://<domena>/api/vonage/answer?k=<VONAGE_WEBHOOK_TOKEN>
// Vonage pošlje parametre "to", "from", "uuid" (GET v poizvedbi ali POST v JSON). Odgovor je NCCO (JSON seznam akcij).
import crypto from "node:crypto";
import { after } from "next/server";
import { handleMissedCall } from "@/lib/missedCall";
import { findBusinessByNumber } from "@/lib/businesses";

export const maxDuration = 20;

function tokenOk(given: string | null): boolean {
  const expected = process.env.VONAGE_WEBHOOK_TOKEN;
  if (!expected || !given) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

async function handle(req: Request, params: Record<string, string>) {
  if (!tokenOk(new URL(req.url).searchParams.get("k"))) {
    console.warn("[vonage] neveljaven žeton");
    return new Response("Forbidden", { status: 403 });
  }
  const b = findBusinessByNumber(params.to || "");
  // Odgovor Vonage vrnemo takoj; SMS in zapis naredimo po odgovoru, da klic ne čaka na SMS.
  after(() => handleMissedCall(req, params.to || "", params.from || "", params.uuid || params.conversation_uuid || ""));
  // Če ima salon posnet pozdrav, ga predvajamo; sicer klic takoj končamo (prazen NCCO).
  const ncco = b?.greetingAudioUrl ? [{ action: "stream", streamUrl: [b.greetingAudioUrl] }] : [];
  return Response.json(ncco);
}

export async function GET(req: Request) {
  return handle(req, Object.fromEntries(new URL(req.url).searchParams));
}

export async function POST(req: Request) {
  let body: Record<string, unknown> = {};
  try {
    body = await req.json();
  } catch {
    /* prazno telo */
  }
  const params = Object.fromEntries(Object.entries(body).map(([k, v]) => [k, String(v ?? "")]));
  return handle(req, params);
}
