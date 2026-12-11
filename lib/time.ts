// Pomožne funkcije za termine (časovni pas Europe/Ljubljana).
import type { Business } from "./businesses";

export const TZ = "Europe/Ljubljana";

export function toMin(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}
export function fromMin(min: number): string {
  return `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
}

/** Današnji datum in trenutni čas v Ljubljani. */
export function nowInLjubljana(): { date: string; minutes: number } {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(new Date());
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "00";
  return { date: `${get("year")}-${get("month")}-${get("day")}`, minutes: Number(get("hour")) * 60 + Number(get("minute")) };
}

export function weekday(date: string): number {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

export function addDays(date: string, n: number): string {
  const [y, m, d] = date.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + n));
  return dt.toISOString().slice(0, 10);
}

/** Prosti začetni časi (vsakih 30 min) za izbran dan in trajanje storitve. */
export function slotsFor(b: Business, date: string, durationMin: number, now = nowInLjubljana()): string[] {
  const h = b.hours[weekday(date) as 0];
  if (!h) return [];
  const open = toMin(h.open);
  const close = toMin(h.close);
  const out: string[] = [];
  for (let t = open; t + durationMin <= close; t += 30) {
    if (date === now.date && t < now.minutes + 60) continue; // vsaj 1 h vnaprej
    out.push(fromMin(t));
  }
  return out;
}

export function formatDateSl(date: string): string {
  const [y, m, d] = date.split("-").map(Number);
  return new Intl.DateTimeFormat("sl-SI", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(
    new Date(Date.UTC(y, m - 1, d)),
  );
}
