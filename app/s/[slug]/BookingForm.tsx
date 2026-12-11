"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { Business } from "@/lib/businesses";
import { slotsFor, nowInLjubljana, addDays, formatDateSl, weekday } from "@/lib/time";

type Props = { business: Pick<Business, "slug" | "name" | "hours" | "services"> & { demo: boolean } };

export default function BookingForm(props: Props) {
  // Termini so odvisni od trenutnega časa, zato obrazec izrišemo šele v brskalniku (stran je statična).
  const [now, setNow] = useState<ReturnType<typeof nowInLjubljana> | null>(null);
  useEffect(() => setNow(nowInLjubljana()), []);
  if (!now) return <p className="muted">Nalagam proste termine …</p>;
  return <Form {...props} now={now} />;
}

function Form({ business: b, now }: Props & { now: ReturnType<typeof nowInLjubljana> }) {
  const [serviceName, setServiceName] = useState(b.services[0]?.name ?? "");
  const service = b.services.find((s) => s.name === serviceName);

  // Naslednjih do 14 odprtih dni (v obdobju 30 dni), ko je odprto in je še kakšen prost termin.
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

  const [state, setState] = useState<"idle" | "sending" | "ok" | "err">("idle");
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!activeTime) {
      setError("Izberite uro.");
      setState("err");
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
      if (!res.ok) throw new Error(data.error || "Napaka pri pošiljanju.");
      setState("ok");
    } catch (err) {
      setError((err as Error).message);
      setState("err");
    }
  }

  if (state === "ok")
    return (
      <div className="notice ok">
        <b>Hvala! Zahtevo smo prejeli.</b>
        <br />
        {serviceName}, {formatDateSl(activeDate)} ob {activeTime}. Termin vam potrdimo s SMS.
        {b.demo && (
          <>
            <br />
            <br />
            <i>(To je demo – zahteva ni bila nikamor poslana.)</i>
          </>
        )}
      </div>
    );

  return (
    <form onSubmit={submit}>
      <label htmlFor="b-svc">Storitev</label>
      <select id="b-svc" value={serviceName} onChange={(e) => setServiceName(e.target.value)}>
        {b.services.map((s) => (
          <option key={s.name} value={s.name}>
            {s.name}{s.priceEur != null ? ` – ${s.priceEur} €` : ""}
          </option>
        ))}
      </select>

      <label htmlFor="b-date">Dan</label>
      {days.length ? (
        <select id="b-date" value={activeDate} onChange={(e) => { setDate(e.target.value); setTime(""); }}>
          {days.map((d) => <option key={d} value={d}>{formatDateSl(d)}</option>)}
        </select>
      ) : (
        <p className="muted">V naslednjih dneh ni prostih terminov. Pokličite nas.</p>
      )}

      {slots.length > 0 && (
        <>
          <label>Ura</label>
          <div className="slots" role="group" aria-label="Izberi uro">
            {slots.map((s) => (
              <button type="button" key={s} className="slot" aria-pressed={activeTime === s} onClick={() => setTime(s)}>{s}</button>
            ))}
          </div>
        </>
      )}

      <div className="row2">
        <div><label htmlFor="b-name">Ime in priimek *</label><input id="b-name" name="name" required autoComplete="name" /></div>
        <div><label htmlFor="b-phone">Mobilna številka *</label><input id="b-phone" name="phone" type="tel" required placeholder="041 123 456" autoComplete="tel" /></div>
      </div>
      <label htmlFor="b-note">Opomba (neobvezno)</label>
      <input id="b-note" name="note" maxLength={300} />
      <input className="sr" tabIndex={-1} name="website" autoComplete="off" aria-hidden="true" />
      <label className="check" style={{ marginTop: 12 }}>
        <input type="checkbox" name="consent" required /><span>Strinjam se z obdelavo podatkov za namen rezervacije (<Link href="/zasebnost">zasebnost</Link>).</span>
      </label>
      <button className="btn" style={{ marginTop: 14, width: "100%" }} disabled={state === "sending" || !days.length}>
        {state === "sending" ? "Pošiljam …" : activeTime ? `Rezerviraj ${formatDateSl(activeDate)} ob ${activeTime}` : "Rezerviraj termin"}
      </button>
      {state === "err" && <div className="notice err">{error}</div>}
    </form>
  );
}
