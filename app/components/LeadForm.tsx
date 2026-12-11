"use client";
import { useState } from "react";
import Link from "next/link";
import { Arrow, Check } from "./landing/Icons";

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
      if (!res.ok) throw new Error(data.error || "Napaka pri pošiljanju. Poskusite znova ali nam pišite.");
      setState("ok");
    } catch (err) {
      setError((err as Error).message);
      setState("err");
    }
  }

  if (state === "ok")
    return (
      <div role="status" style={{ display: "grid", gap: 12, justifyItems: "start", padding: "10px 0" }}>
        <span style={{ width: 48, height: 48, borderRadius: "50%", background: "#e3f4ea", color: "#17924a", display: "grid", placeItems: "center" }}><Check size={22} /></span>
        <h3 style={{ fontSize: "1.6rem" }}>Hvala, prejeli smo.</h3>
        <p style={{ color: "var(--soft)" }}>Pokličemo vas v enem delovnem dnevu in skupaj nastavimo brezplačen mesec.</p>
      </div>
    );

  return (
    <form onSubmit={submit} noValidate={false}>
      <div className="row2">
        <div><label htmlFor="l-name">Ime in priimek</label><input id="l-name" name="name" required autoComplete="name" /></div>
        <div><label htmlFor="l-company">Podjetje <span style={{ fontWeight: 400, color: "var(--soft)" }}>(neobvezno)</span></label><input id="l-company" name="company" autoComplete="organization" /></div>
      </div>
      <div className="row2">
        <div><label htmlFor="l-phone">Telefon</label><input id="l-phone" name="phone" type="tel" required placeholder="041 123 456" autoComplete="tel" /></div>
        <div><label htmlFor="l-email">E-pošta <span style={{ fontWeight: 400, color: "var(--soft)" }}>(neobvezno)</span></label><input id="l-email" name="email" type="email" autoComplete="email" /></div>
      </div>
      <label htmlFor="l-plan">Zanima me</label>
      <select id="l-plan" name="plan" defaultValue="start">
        <option value="start">Start: SMS ob zgrešenem klicu</option>
        <option value="pro">Pro: še AI asistent na spletni strani</option>
        <option value="premium">Premium: AI telefonska recepcija (čakalna lista)</option>
        <option value="ne-vem">Še ne vem, svetujte mi</option>
      </select>
      <label htmlFor="l-msg">Kdaj vas lahko pokličemo? <span style={{ fontWeight: 400, color: "var(--soft)" }}>(neobvezno)</span></label>
      <textarea id="l-msg" name="message" rows={2} placeholder="Npr. med 13. in 14. uro" />
      <input className="sr" tabIndex={-1} name="website" autoComplete="off" aria-hidden="true" />
      <label className="check"><input type="checkbox" name="consent" required /><span>Strinjam se, da me kontaktirate glede ponudbe. <Link href="/zasebnost">Zasebnost</Link></span></label>
      <button className="lp-btn brand" disabled={state === "sending"}>
        {state === "sending" ? "Pošiljam …" : <>Želim brezplačen mesec <Arrow /></>}
      </button>
      <p className="form-foot">Brez plačila vnaprej. Brez vezave.</p>
      {state === "err" && <div className="notice err" role="alert">{error}</div>}
    </form>
  );
}
