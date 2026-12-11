"use client";
import { useState } from "react";

export default function RoiCalculator() {
  const [missed, setMissed] = useState(4); // zgrešeni klici na dan
  const [value, setValue] = useState(35); // povprečna vrednost obiska
  const [rate, setRate] = useState(25); // % ujetih s SMS
  const days = 22;
  const recovered = Math.round(missed * days * (rate / 100));
  const money = recovered * value;
  const fmt = (n: number) => new Intl.NumberFormat("sl-SI").format(n);

  return (
    <div className="card">
      <div className="grid g2" style={{ alignItems: "center" }}>
        <div>
          <label htmlFor="r1">Zgrešeni klici na dan: <b>{missed}</b></label>
          <input id="r1" type="range" min={1} max={20} value={missed} onChange={(e) => setMissed(+e.target.value)} />
          <label htmlFor="r2">Povprečna vrednost stranke: <b>{value} €</b></label>
          <input id="r2" type="range" min={10} max={200} step={5} value={value} onChange={(e) => setValue(+e.target.value)} />
          <label htmlFor="r3">Delež, ki ga SMS pripelje nazaj: <b>{rate} %</b></label>
          <input id="r3" type="range" min={5} max={60} step={5} value={rate} onChange={(e) => setRate(+e.target.value)} />
          <p className="small muted" style={{ marginTop: 10 }}>Izračun za 22 delovnih dni. Številke prilagodite svojemu podjetju.</p>
        </div>
        <div style={{ textAlign: "center" }}>
          <div className="muted">Na mesec bi lahko dodatno zaslužili</div>
          <div className="bigstat">≈ {fmt(money)} €</div>
          <div className="muted">({fmt(recovered)} strank, ki bi jih sicer izgubili)</div>
          <p className="small muted" style={{ marginTop: 12 }}>Paket Start stane 59 € / mesec.</p>
        </div>
      </div>
    </div>
  );
}
