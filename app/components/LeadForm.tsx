"use client";
import { useState } from "react";
import Link from "next/link";

export default function LeadForm() {
  const [state, setState] = useState<"idle" | "sending" | "ok" | "err">("idle");
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState("sending");
    setError("");
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: f.get("name"), company: f.get("company"), phone: f.get("phone"), email: f.get("email"),
          plan: f.get("plan"), message: f.get("message"), consent: f.get("consent") === "on", website: f.get("website"),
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
    return <div className="notice ok">Hvala! Pokličemo vas v 1 delovnem dnevu in skupaj nastavimo brezplačen preizkus.</div>;

  return (
    <form onSubmit={submit}>
      <div className="row2">
        <div><label htmlFor="l-name">Ime in priimek *</label><input id="l-name" name="name" required autoComplete="name" /></div>
        <div><label htmlFor="l-company">Podjetje</label><input id="l-company" name="company" autoComplete="organization" /></div>
      </div>
      <div className="row2">
        <div><label htmlFor="l-phone">Telefon *</label><input id="l-phone" name="phone" type="tel" required placeholder="041 123 456" autoComplete="tel" /></div>
        <div><label htmlFor="l-email">E-pošta</label><input id="l-email" name="email" type="email" autoComplete="email" /></div>
      </div>
      <label htmlFor="l-plan">Zanima me paket</label>
      <select id="l-plan" name="plan" defaultValue="start">
        <option value="start">Start – SMS ob zgrešenem klicu</option>
        <option value="pro">Pro – + AI asistent na spletni strani</option>
        <option value="premium">Premium – + AI telefonska recepcija</option>
        <option value="ne-vem">Še ne vem</option>
      </select>
      <label htmlFor="l-msg">Sporočilo</label>
      <textarea id="l-msg" name="message" rows={3} placeholder="Npr. kdaj vas lahko pokličemo" />
      <input className="sr" tabIndex={-1} name="website" autoComplete="off" aria-hidden="true" />
      <label className="check"><input type="checkbox" name="consent" required /><span>Strinjam se, da me kontaktirate glede ponudbe (<Link href="/zasebnost">zasebnost</Link>).</span></label>
      <button className="btn" style={{ marginTop: 14 }} disabled={state === "sending"}>{state === "sending" ? "Pošiljam …" : "Želim brezplačen mesec"}</button>
      {state === "err" && <div className="notice err">{error}</div>}
    </form>
  );
}
