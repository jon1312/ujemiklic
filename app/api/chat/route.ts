import { generateText } from "ai";
import { mistral } from "@ai-sdk/mistral";
import { getBusiness, hoursText, priceText, DAY_NAMES, type Business } from "@/lib/businesses";
import { nowInLjubljana, weekday, addDays, fromMin } from "@/lib/time";
import { rateLimited, clientIp } from "@/lib/rateLimit";

export const maxDuration = 30;

/**
 * Izbira AI modela:
 * - če je nastavljen MISTRAL_API_KEY → neposredno Mistral (EU), model MISTRAL_MODEL ali "mistral-small-latest";
 * - sicer Vercel AI Gateway z modelom AI_MODEL (npr. "anthropic/claude-haiku-5.5").
 * Če noben ne deluje, klepet uporabi rezervne odgovore (fallbackAnswer).
 */
function aiModel() {
  if (process.env.MISTRAL_API_KEY) return mistral(process.env.MISTRAL_MODEL || "mistral-small-latest");
  return process.env.AI_MODEL || "anthropic/claude-haiku-5.5";
}

const fmtDay = (date: string) => {
  const [y, m, d] = date.split("-");
  return `${DAY_NAMES[weekday(date)]}, ${Number(d)}. ${Number(m)}. ${y}`;
};
function today(): string {
  const n = nowInLjubljana();
  return `${fmtDay(n.date)}, ura ${fromMin(n.minutes)}`;
}
function tomorrow(): string {
  return fmtDay(addDays(nowInLjubljana().date, 1));
}

type Msg = { role: "user" | "assistant"; content: string };

function systemPrompt(b: Business): string {
  return [
    `Si prijazen AI asistent podjetja "${b.name}" (${b.type}). Si umetna inteligenca, ne človek – če te kdo vpraša, to jasno povej.`,
    `Odgovarjaj kratko (največ 3–4 stavke), vljudno, v jeziku zadnjega sporočila uporabnika (privzeto slovenščina) – nikoli ne mešaj dveh jezikov v istem odgovoru. Piši navadno besedilo brez markdown oblikovanja (brez zvezdic, # in podčrtajev); za sezname uporabi "• ".`,
    `Uporabljaj IZKLJUČNO spodnje podatke. Če odgovora ni v podatkih, tega ne ugibaj: povej, da tega ne veš, in predlagaj klic na ${b.phone}.`,
    `Ne obljubljaj prostih terminov. Za rezervacijo uporabnika usmeri na obrazec "Rezerviraj termin" na tej strani; termin salon potrdi s SMS.`,
    `Ne zbiraj osebnih podatkov v klepetu (EMŠO, kartice, zdravstveni podatki). Ne odgovarjaj na vprašanja, ki niso povezana s podjetjem.`,
    `Danes je ${today()}. Jutri je ${tomorrow()}. Pri vprašanjih o "danes", "jutri" ipd. upoštevaj ta datum in delovni čas.`,
    ``,
    `PODATKI:`,
    `Naslov: ${b.address}`,
    `Telefon: ${b.phone}`,
    `Delovni čas:\n${hoursText(b)}`,
    `Storitve in cene:\n${b.services.map((s) => `- ${s.name}: ${priceText(s)} (približno ${s.durationMin} min)`).join("\n")}`,
    `Pogosta vprašanja:\n${b.faq.map((f) => `V: ${f.q}\nO: ${f.a}`).join("\n")}`,
    b.extraInfo ? `Dodatno: ${b.extraInfo}` : "",
  ].join("\n");
}

/** Groba zaznava jezika zadnjega sporočila (sl/en), da model ne meša jezikov. */
function detectLang(text: string): "sl" | "en" | null {
  const t = text.toLowerCase();
  if (/[čšž]/.test(t)) return "sl";
  const words = t.match(/[a-z']+/g) || [];
  const EN = new Set(["the","is","are","do","does","you","your","what","when","where","how","much","price","prices","open","book","appointment","can","i","have","hi","hello","thanks","thank","please","today","tomorrow","haircut","cost","which","there","any","it","for","a","an","my","me"]);
  const SL = new Set(["je","so","ali","kaj","kdaj","kje","kako","koliko","imate","lahko","rad","rada","bi","se","za","in","na","ni","pozdravljeni","hvala","prosim","danes","jutri","termin","cena","cene","odprto","sem","vas","vam"]);
  let en = 0, sl = 0;
  for (const w of words) { if (EN.has(w)) en++; if (SL.has(w)) sl++; }
  if (en > sl) return "en";
  if (sl > en) return "sl";
  return null;
}

function languageRule(lang: "sl" | "en" | null): string {
  if (lang === "en")
    return "LANGUAGE: The customer writes in English. Reply ONLY in English. Translate service names, opening hours and FAQ answers from the data into English. Do not use any Slovenian words (except names and addresses). Plain text only, no markdown or asterisks.";
  if (lang === "sl")
    return "JEZIK: Uporabnik piše v slovenščini. Odgovori IZKLJUČNO v slovenščini, brez angleških besed.";
  return "JEZIK: Odgovori v celoti v istem jeziku, v katerem je napisano zadnje sporočilo uporabnika. Ne mešaj jezikov v istem odgovoru; podatke po potrebi prevedi.";
}

/** Klepet prikazuje navadno besedilo: odstrani markdown (zvezdice, naslove, podčrtaje). */
function plainText(s: string): string {
  return s
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/__(.+?)__/g, "$1")
    .replace(/^\s*#{1,6}\s+/gm, "")
    .replace(/^\s*[-*]\s+/gm, "• ")
    .replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s.,!?)]|$)/g, "$1$2")
    .replace(/\*/g, "")
    .trim();
}

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

/** Rezervni odgovor brez AI (če AI ni dosegljiv). */
function fallbackAnswer(b: Business, q: string): string {
  const t = norm(q);
  const GENERIC = new Set(["lasje", "kratki", "dolgi", "srednje", "lakom", "storitev"]);
  const svc = b.services.find((s) => norm(s.name).split(/\W+/).filter((w) => w.length > 4 && !GENERIC.has(w)).some((w) => t.includes(w.slice(0, 5))));
  if (svc) return `${svc.name}: ${priceText(svc)} (približno ${svc.durationMin} min). Termin lahko rezervirate z obrazcem na tej strani.`;
  if (/(ura|odprt|delovn|kdaj|\bcas\b|odpiralni|delate|ponedelj|torek|sred|cetrt|petek|sobot|nedelj|praznik|vikend|open|hours)/.test(t)) return `Naš delovni čas:\n${hoursText(b)}`;
  if (/(cen|kolik|stane|cenik|€|eur|price|cost)/.test(t))
    return `Cenik:\n${b.services.map((s) => `• ${s.name}: ${priceText(s)}`).join("\n")}`;
  if (/(rezerv|termin|naroc)/.test(t)) return `Termin lahko rezervirate z obrazcem "Rezerviraj termin" na tej strani. Potrdili ga bomo s SMS.`;
  const STOP = new Set(["lahko", "imate", "voljo", "kateri", "katere", "kaksne", "kaksen", "vasem", "vasega"]);
  const hit = b.faq.find((f) => norm(f.q).split(/\W+/).filter((w) => w.length > 4 && !STOP.has(w)).some((w) => t.includes(w.slice(0, 5))));
  if (hit) return hit.a;
  if (/(kje|naslov|lokacij|where|address)/.test(t)) return `Najdete nas na naslovu ${b.address}.`;
  return `Na to vprašanje žal ne znam odgovoriti. Pokličite nas na ${b.phone} ali rezervirajte termin z obrazcem na tej strani.`;
}

export async function POST(req: Request) {
  let body: { slug?: string; messages?: Msg[] };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Neveljavna zahteva." }, { status: 400 });
  }
  const b = getBusiness(String(body.slug || ""));
  if (!b) return Response.json({ error: "Podjetje ne obstaja." }, { status: 404 });
  if (b.plan === "start") return Response.json({ error: "Chatbot ni vključen v paket." }, { status: 403 });

  const ip = clientIp(req);
  if (rateLimited(`chat:${ip}`, 20, 10 * 60_000))
    return Response.json({ reply: `Prejeli smo veliko sporočil. Za hitrejši odgovor nas pokličite na ${b.phone}.` });

  const messages = (Array.isArray(body.messages) ? body.messages : [])
    .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .slice(-12)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 600) }));
  if (!messages.length || messages[messages.length - 1].role !== "user")
    return Response.json({ error: "Manjka vprašanje." }, { status: 400 });

  const last = messages[messages.length - 1].content;
  // Če zadnje sporočilo ni jasno (npr. "ok"), vzemi jezik iz prejšnjih sporočil uporabnika.
  const lang =
    detectLang(last) ??
    messages.filter((m) => m.role === "user").map((m) => detectLang(m.content)).filter(Boolean).pop() ??
    null;
  try {
    const { text } = await generateText({
      model: aiModel(),
      instructions: `${systemPrompt(b)}\n\n${languageRule(lang)}`,
      messages,
      maxOutputTokens: 350,
      maxRetries: 1,
      timeout: 20_000,
    });
    return Response.json({ reply: plainText(text) || fallbackAnswer(b, last) });
  } catch (e) {
    console.error("[chat] AI napaka, uporabljam rezervni odgovor:", (e as Error)?.message);
    return Response.json({ reply: fallbackAnswer(b, last), fallback: true });
  }
}
