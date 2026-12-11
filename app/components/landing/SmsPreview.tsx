"use client";
import { useState } from "react";

const EXAMPLES = ["Frizerski salon Maja", "Avtoservis Novak", "Fizioterapija Gibanje"];
const HOST = "https://ujemiklic.vercel.app";

/** Ista pretvorba kot pri pošiljanju (lib/sms toGsm): brez šumnikov, da gre v 1 SMS. */
function gsm(s: string) {
  return s.replace(/€/g, "EUR").replace(/[–—]/g, "-").replace(/[„“”]/g, '"').replace(/[‚‘’]/g, "'").replace(/…/g, "...")
    .replace(/[đĐ]/g, (c) => (c === "đ" ? "d" : "D")).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^\x20-\x7E\n]/g, "");
}
const slugify = (s: string) => gsm(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 24) || "vase-podjetje";
const GENERIC = /^(frizerski|frizerstvo|kozmeticni|kozmetika|salon|studio|center|centre|avtoservis|servis|ambulanta|fizioterapija|d\.?o\.?o\.?|s\.?p\.?)$/i;
/** Pošiljatelj SMS (do 11 znakov, brez presledkov), npr. »Frizerski salon Špela« → »SalonSpela«. */
function sender(s: string) {
  if (!s || s === "Vaše podjetje") return "VaseIme";
  const words = gsm(s).split(/\s+/).map((w) => w.replace(/[^A-Za-z0-9]/g, "")).filter(Boolean);
  const full = words.join("");
  if (full.length <= 11) return full || "UjemiKlic";
  const core = words.filter((w) => !GENERIC.test(w)).join("");
  const kind = words.filter((w) => GENERIC.test(w)).pop();
  const pre = kind ? kind[0].toUpperCase() + kind.slice(1).toLowerCase() : "";
  if (core && pre && (pre + core).length <= 11) return pre + core;
  return (core || full).slice(0, 11);
}

export default function SmsPreview() {
  const [name, setName] = useState("");
  const shown = name.trim() || "Vaše podjetje";
  const text = gsm(`${shown}: zdaj se ne moremo oglasiti. Termin rezervirajte tu: ${HOST}/s/${slugify(shown)} Poklicemo vas nazaj.`);
  const parts = text.length <= 160 ? 1 : Math.ceil(text.length / 153);

  return (
    <div className="lp-try">
      <div className="lp-try-in">
        <label htmlFor="try-name">Ime vašega podjetja</label>
        <input id="try-name" value={name} maxLength={40} placeholder="Npr. Frizerski salon Maja" autoComplete="organization"
          onChange={(e) => setName(e.target.value)} />
        <div className="lp-try-chips" aria-label="Primeri">
          {EXAMPLES.map((ex) => (
            <button type="button" key={ex} onClick={() => setName(ex)} aria-pressed={name === ex}>{ex}</button>
          ))}
        </div>
        <p className="lp-note">Besedilo prilagodimo vam. Šumnike zamenjamo, da gre sporočilo v en SMS in vas stane manj.</p>
      </div>
      <div className="lp-try-out" aria-live="polite">
        <div className="lp-try-card">
          <div className="lp-try-head">
            <span className="lp-try-av">{(shown[0] || "V").toUpperCase()}</span>
            <div><b>{sender(shown)}</b><span>SMS · zdaj</span></div>
          </div>
          <p key={text} className="lp-try-bubble">{text}</p>
          <div className="lp-try-meta">
            <span>{parts} SMS</span>
            <span>{text.length} / 160 znakov</span>
          </div>
        </div>
      </div>
    </div>
  );
}
