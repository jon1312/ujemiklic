// Vsaka stranka (podjetje) je en vnos v tem seznamu.
// Novo stranko dodaš tako, da skopiraš demo vnos in spremeniš podatke.

export type Service = { name: string; durationMin: number; priceEur: number | null };
export type DayHours = { open: string; close: string } | null; // null = zaprto
export type Business = {
  slug: string;
  demo?: boolean; // demo: rezervacije se ne shranjujejo in SMS se ne pošilja
  name: string;
  type: string; // npr. "frizerski salon"
  tagline?: string;
  address: string;
  phone: string; // javna številka podjetja (prikazana strankam)
  notifyPhone?: string; // mobilna številka lastnika za SMS obvestila o rezervacijah (+386...)
  twilioNumbers?: string[]; // številke (Vonage ali Twilio), na katere je preusmerjen neodgovorjen klic (E.164)
  greetingAudioUrl?: string; // neobvezen posnetek (mp3), ki se predvaja klicatelju
  notifyOwnerOnMissedCall?: boolean;
  smsFrom?: string; // pošiljatelj SMS strankam, npr. "SalonAna" (do 11 znakov, brez presledkov); sicer SMS_FROM
  plan: "start" | "pro" | "premium";
  accent?: string;
  // 0 = nedelja ... 6 = sobota
  hours: Record<0 | 1 | 2 | 3 | 4 | 5 | 6, DayHours>;
  services: Service[];
  faq: { q: string; a: string }[];
  extraInfo?: string; // dodatne informacije za chatbota (parkiranje, plačilo ...)
};

export const businesses: Business[] = [
  {
    slug: "salon-demo",
    demo: true,
    name: "Salon Demo",
    type: "frizerski in kozmetični salon",
    tagline: "Primer, kako vidi stran vaša stranka",
    address: "Primerna ulica 1, 1000 Ljubljana",
    phone: "+386 1 000 00 00",
    plan: "pro",
    accent: "#b4527a",
    hours: {
      0: null,
      1: { open: "08:00", close: "19:00" },
      2: { open: "08:00", close: "19:00" },
      3: { open: "08:00", close: "19:00" },
      4: { open: "08:00", close: "19:00" },
      5: { open: "08:00", close: "17:00" },
      6: { open: "08:00", close: "13:00" },
    },
    services: [
      { name: "Žensko striženje", durationMin: 45, priceEur: 28 },
      { name: "Moško striženje", durationMin: 30, priceEur: 17 },
      { name: "Barvanje (kratki lasje)", durationMin: 90, priceEur: 45 },
      { name: "Pramenski (balayage)", durationMin: 150, priceEur: 95 },
      { name: "Feniranje", durationMin: 30, priceEur: 18 },
      { name: "Manikura z gel lakom", durationMin: 60, priceEur: 30 },
    ],
    faq: [
      { q: "Ali lahko plačam s kartico?", a: "Da, sprejemamo gotovino in vse plačilne kartice." },
      { q: "Ali je parkiranje na voljo?", a: "Da, brezplačno parkirišče je pred salonom." },
      { q: "Kako odpovem termin?", a: "Termin odpovejte vsaj 24 ur prej po telefonu ali SMS." },
      { q: "Ali imate darilne bone?", a: "Da, darilne bone lahko kupite v salonu v poljubni vrednosti." },
    ],
    extraInfo: "Cene so okvirne in so odvisne od dolžine las. Za barvanje dolgih las je cena višja.",
  },
];

export function getBusiness(slug: string): Business | undefined {
  return businesses.find((b) => b.slug === slug);
}

export function findBusinessByNumber(e164: string): Business | undefined {
  const n = normalizePhone(e164);
  return businesses.find((b) => b.twilioNumbers?.some((t) => normalizePhone(t) === n));
}

export function normalizePhone(raw: string): string {
  let p = (raw || "").replace(/[^\d+]/g, "");
  if (p.startsWith("00")) p = "+" + p.slice(2);
  if (p.startsWith("0")) p = "+386" + p.slice(1);
  if (!p.startsWith("+") && p.length >= 8) p = "+" + p;
  return p;
}

export const DAY_NAMES = ["nedelja", "ponedeljek", "torek", "sreda", "četrtek", "petek", "sobota"];

export function hoursText(b: Business): string {
  return [1, 2, 3, 4, 5, 6, 0]
    .map((d) => {
      const h = b.hours[d as 0];
      return `${DAY_NAMES[d]}: ${h ? `${h.open}–${h.close}` : "zaprto"}`;
    })
    .join("\n");
}

export function priceText(s: Service): string {
  return s.priceEur == null ? "po dogovoru" : `${s.priceEur} €`;
}
