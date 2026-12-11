"use client";
import { useEffect, useRef, useState } from "react";

const fmt = (n: number) => new Intl.NumberFormat("sl-SI").format(n);
const pct = (v: number, min: number, max: number) => `${((v - min) / (max - min)) * 100}%`;

function Range(props: { id: string; label: string; shown: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void }) {
  const { id, label, shown, value, min, max, step = 1, onChange } = props;
  return (
    <div className="lp-range">
      <label htmlFor={id}>{label}<b>{shown}</b></label>
      <input id={id} type="range" min={min} max={max} step={step} value={value}
        style={{ ["--p" as string]: pct(value, min, max) }}
        onChange={(e) => onChange(+e.target.value)} />
    </div>
  );
}

/** Številka se gladko prešteje do nove vrednosti. */
function useTween(target: number, ms = 450) {
  const [v, setV] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setV(target); from.current = target; return; }
    const start = performance.now();
    const a = from.current;
    let raf = 0;
    const step = (t: number) => {
      const k = Math.min(1, (t - start) / ms);
      const e = 1 - Math.pow(1 - k, 3);
      const cur = Math.round(a + (target - a) * e);
      setV(cur);
      from.current = cur;
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return v;
}

export default function RoiCalculator() {
  const [missed, setMissed] = useState(4); // zgrešeni klici na dan
  const [value, setValue] = useState(35); // povprečna vrednost obiska
  const [rate, setRate] = useState(25); // % ujetih s SMS
  const days = 22;
  const recovered = Math.round(missed * days * (rate / 100));
  const money = recovered * value;
  const shownMoney = useTween(money);

  return (
    <div className="lp-calc">
      <div className="lp-calc-in">
        <Range id="r1" label="Neodgovorjeni klici na dan" shown={String(missed)} value={missed} min={1} max={20} onChange={setMissed} />
        <Range id="r2" label="Povprečen račun stranke" shown={`${value} €`} value={value} min={10} max={200} step={5} onChange={setValue} />
        <Range id="r3" label="Koliko jih SMS pripelje nazaj" shown={`${rate} %`} value={rate} min={5} max={60} step={5} onChange={setRate} />
        <p className="lp-note">Ocena za 22 delovnih dni. Vnesite svoje številke.</p>
      </div>
      <div className="lp-calc-out">
        <span className="sr" aria-live="polite">Dodaten prihodek na mesec približno {fmt(money)} €</span>
        <span className="muted">Dodaten prihodek na mesec</span>
        <span className="big" aria-hidden="true">{fmt(shownMoney)} €</span>
        <span className="muted">{fmt(recovered)} strank, ki bi sicer poklicale drugam</span>
        <hr />
        <span className="muted">Paket Pro stane 149 € na mesec.{money > 149 ? ` Dodaten prihodek je ${fmt(Math.floor(money / 149))}-krat večji od cene.` : ""}</span>
        <a href="#zacni" className="lp-btn brand lp-calc-cta">Ujemite te stranke, prvi mesec brezplačno</a>
      </div>
    </div>
  );
}
