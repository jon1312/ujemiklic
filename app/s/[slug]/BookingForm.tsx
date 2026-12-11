"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { Business } from "@/lib/businesses";
import { slotsFor, nowInLjubljana, addDays, formatDateSl, weekday, toMin } from "@/lib/time";

type Props = { business: Pick<Business, "slug" | "name" | "hours" | "services" | "address"> & { demo: boolean } };
type Now = ReturnType<typeof nowInLjubljana>;

const DOW = ["ned", "pon", "tor", "sre", "čet", "pet", "sob"];
const MON = ["jan", "feb", "mar", "apr", "maj", "jun", "jul", "avg", "sep", "okt", "nov", "dec"];
const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
const price = (p: number | null) => (p == null ? "po dogovoru" : `${p} €`);
const dur = (m: number) => (m < 60 ? `${m} min` : m % 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m / 60} h`);

export default function BookingForm(props: Props) {
  // Termini so odvisni od trenutnega časa, zato obrazec izrišemo šele v brskalniku (stran je statična).
  const [now, setNow] = useState<Now | null>(null);
  useEffect(() => setNow(nowInLjubljana()), []);
  if (!now) return <div className="sp-empty sp-loading">Nalagam proste termine …</div>;
  return <Form {...props} now={now} />;
}

function ics(name: string, address: string, service: string, date: string, time: string, minutes: number) {
  const d = date.replace(/-/g, "");
  const start = toMin(time);
  const hhmm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}${String(m % 60).padStart(2, "0")}00`;
  const esc = (s: string) => s.replace(/[,;\\]/g, (c) => "\\" + c);
  const body = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//UjemiKlic//SL", "BEGIN:VEVENT",
    `UID:${d}${hhmm(start)}-${Math.random().toString(36).slice(2)}@ujemiklic`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").slice(0, 15)}Z`,
    `DTSTART;TZID=Europe/Ljubljana:${d}T${hhmm(start)}`,
    `DTEND;TZID=Europe/Ljubljana:${d}T${hhmm(start + minutes)}`,
    `SUMMARY:${esc(`${service} – ${name}`)}`, `LOCATION:${esc(address)}`,
    "END:VEVENT", "END:VCALENDAR",
  ].join("\r\n");
  return URL.createObjectURL(new Blob([body], { type: "text/calendar;charset=utf-8" }));
}

function Form({ business: b, now }: Props & { now: Now }) {
  const [serviceName, setServiceName] = useState(b.services[0]?.name ?? "");
  const service = b.services.find((s) => s.name === serviceName);

  // Naslednjih do 14 odprtih dni (v obdobju 30 dni), ko je še kakšen prost termin.
  const days = useMemo(() => {
    const out: string[] = [];
    for (let i = 0; i < 30 && out.length < 14; i++) {
      const d = addDays(now.date, i);
      if (!b.hours[weekday(d) as 0]) continue;
      if (service && slotsFor(b as Business, d, service.durationMin, now).length) out.push(d);
    }
    return out;
  }, [b, service, now]);

  const [date, setDate] = useState("");
  const activeDate = days.includes(date) ? date : days[0] ?? "";
  const slots = service && activeDate ? slotsFor(b as Business, activeDate, service.durationMin, now) : [];
  const [time, setTime] = useState("");
  const activeTime = slots.includes(time) ? time : "";
  const morning = slots.filter((s) => toMin(s) < 12 * 60);
  const afternoon = slots.filter((s) => toMin(s) >= 12 * 60);

  const [state, setState] = useState<"idle" | "sending" | "ok" | "err">("idle");
  const [error, setError] = useState("");
  const [cal, setCal] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!activeTime) {
      document.getElementById("sp-s2")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    const f = new FormData(e.currentTarget);
    setState("sending");
    setError("");
    try {
      const res = await fetch("/api/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: b.slug, service: serviceName, date: activeDate, time: activeTime,
          name: f.get("name"), phone: f.get("phone"), note: f.get("note"),
          consent: f.get("consent") === "on", website: f.get("website"),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Napaka pri pošiljanju. Poskusite znova.");
      if (service) setCal(ics(b.name, b.address, service.name, activeDate, activeTime, service.durationMin));
      setState("ok");
      document.getElementById("rezervacija")?.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (err) {
      setError((err as Error).message);
      setState("err");
    }
  }

  if (state === "ok")
    return (
      <div className="sp-done" role="status">
        <div className="sp-check"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></div>
        <h2>Hvala, zahtevo smo prejeli.</h2>
        <p>Termin vam potrdimo s SMS sporočilom. Če se karkoli spremeni, nas pokličite.</p>
        <div className="sp-ticket">
          <b>{serviceName}</b>
          <span>{cap(formatDateSl(activeDate))} ob {activeTime}</span>
          <span>{b.name} · {b.address}</span>
        </div>
        <div className="sp-actions">
          {cal && <a className="sp-btn line" href={cal} download="termin.ics">Dodaj v koledar</a>}
          <button className="sp-btn line" onClick={() => { setState("idle"); setTime(""); }}>Nova rezervacija</button>
        </div>
        {b.demo && <p className="sp-demo-note">To je predstavitev. Zahteva ni bila poslana nikamor.</p>}
      </div>
    );

  // na telefonu po izbiri samodejno pomakni na naslednji korak
  const next = (id: string) => {
    if (typeof window === "undefined" || window.innerWidth > 760) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" }));
  };

  const step2 = !!activeDate;
  const step3 = !!activeTime;

  return (
    <form onSubmit={submit} noValidate={false}>
      <div className="sp-step">
        <div className="sp-step-t"><span className="sp-step-n done">1</span>Izberite storitev</div>
        <div className="sp-svcs" role="radiogroup" aria-label="Storitev">
          {b.services.map((s) => (
            <button type="button" role="radio" key={s.name} className="sp-svc" aria-checked={s.name === serviceName}
              onClick={() => { setServiceName(s.name); setTime(""); next("sp-s2"); }}>
              <i className="sp-radio" aria-hidden="true" />
              <b>{s.name}</b>
              <small>{dur(s.durationMin)}</small>
              <span className="pr">{price(s.priceEur)}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="sp-step" id="sp-s2">
        <div className="sp-step-t"><span className={`sp-step-n${step3 ? " done" : ""}`}>2</span>Izberite termin</div>
        {days.length ? (
          <>
            <div className="sp-days" role="group" aria-label="Dan">
              {days.map((d) => {
                const [, m, dd] = d.split("-").map(Number);
                return (
                  <button type="button" key={d} className="sp-day" aria-pressed={d === activeDate} aria-label={formatDateSl(d)}
                    onClick={() => { setDate(d); setTime(""); }}>
                    <small>{d === now.date ? "danes" : d === addDays(now.date, 1) ? "jutri" : DOW[weekday(d)]}</small>
                    <b>{dd}</b>
                    <span>{MON[m - 1]}</span>
                  </button>
                );
              })}
            </div>
            {step2 && [["Dopoldne", morning], ["Popoldne", afternoon]].map(([label, list]) =>
              (list as string[]).length ? (
                <div className="sp-slot-g" key={label as string}>
                  <small>{label as string}</small>
                  <div className="sp-slots" role="group" aria-label={`Ura, ${label}`}>
                    {(list as string[]).map((s) => (
                      <button type="button" key={s} className="sp-slot" aria-pressed={activeTime === s} onClick={() => { setTime(s); next("sp-s3"); }}>{s}</button>
                    ))}
                  </div>
                </div>
              ) : null)}
          </>
        ) : (
          <div className="sp-empty">V naslednjih dneh ni prostih terminov. Pokličite nas in poiščemo termin.</div>
        )}
      </div>

      <div className="sp-step" id="sp-s3">
        <div className="sp-step-t"><span className="sp-step-n">3</span>Vaši podatki</div>
        <div className="sp-fields">
          <div className="sp-field"><label htmlFor="b-name">Ime in priimek</label><input id="b-name" name="name" required autoComplete="name" /></div>
          <div className="sp-field"><label htmlFor="b-phone">Mobilna številka</label><input id="b-phone" name="phone" type="tel" required placeholder="041 123 456" autoComplete="tel" inputMode="tel" /></div>
          <div className="sp-field full"><label htmlFor="b-note">Opomba <i>(neobvezno)</i></label><input id="b-note" name="note" maxLength={300} placeholder="Npr. dolgi lasje" /></div>
        </div>
        <input className="sp-hp" tabIndex={-1} name="website" autoComplete="off" aria-hidden="true" />
        <label className="sp-consent"><input type="checkbox" name="consent" required /><span>Strinjam se z obdelavo podatkov za namen rezervacije. <Link href="/zasebnost">Zasebnost</Link></span></label>
      </div>

      <div className={`sp-bar${activeTime ? " ready" : ""}`}>
      {service && (
        <div className="sp-summary" aria-live="polite">
          <div>
            <b>{service.name}</b>
            <span>{activeTime ? `${cap(formatDateSl(activeDate))} ob ${activeTime}` : "Izberite uro"}</span>
          </div>
          <span className="pr">{price(service.priceEur)}</span>
        </div>
      )}
      <button className="sp-btn block sp-submit" disabled={state === "sending" || !days.length}
        type={activeTime ? "submit" : "button"}
        onClick={activeTime ? undefined : () => document.getElementById("sp-s2")?.scrollIntoView({ behavior: "smooth", block: "start" })}>
        {state === "sending" ? "Pošiljam …" : activeTime ? "Rezerviraj termin" : "Izberite uro zgoraj"}
      </button>
      </div>
      <p className="sp-fine">Brez registracije. Termin vam potrdimo s SMS.</p>
      {state === "err" && <div className="sp-err" role="alert">{error}</div>}
    </form>
  );
}
