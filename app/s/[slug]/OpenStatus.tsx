"use client";
import { useEffect, useState } from "react";
import type { Business } from "@/lib/businesses";
import { nowInLjubljana, toMin, weekday, addDays } from "@/lib/time";

// Lokalna kopija (ne uvažamo lib/businesses v brskalnik, da podatki strank ne pridejo v JS).
const DAY_NAMES = ["nedelja", "ponedeljek", "torek", "sreda", "četrtek", "petek", "sobota"];
const DAY_ACC = ["nedeljo", "ponedeljek", "torek", "sredo", "četrtek", "petek", "soboto"];

/** »Odprto · do 19:00« ali »Zaprto · odpremo jutri ob 8:00«. Izračuna se v brskalniku (stran je statična). */
export function OpenStatus({ hours }: { hours: Business["hours"] }) {
  const [text, setText] = useState<{ open: boolean; label: string } | null>(null);
  useEffect(() => {
    const now = nowInLjubljana();
    const h = hours[weekday(now.date) as 0];
    if (h && now.minutes >= toMin(h.open) && now.minutes < toMin(h.close)) {
      setText({ open: true, label: `Odprto · do ${h.close}` });
      return;
    }
    if (h && now.minutes < toMin(h.open)) { setText({ open: false, label: `Zaprto · odpremo danes ob ${h.open}` }); return; }
    for (let i = 1; i <= 7; i++) {
      const d = addDays(now.date, i);
      const n = hours[weekday(d) as 0];
      if (n) {
        setText({ open: false, label: `Zaprto · odpremo ${i === 1 ? "jutri" : `v ${DAY_ACC[weekday(d)]}`} ob ${n.open}` });
        return;
      }
    }
    setText({ open: false, label: "Zaprto" });
  }, [hours]);
  if (!text) return <span className="sp-status"><span className="sp-dot" />&nbsp;</span>;
  return <span className="sp-status"><span className={`sp-dot${text.open ? " open" : ""}`} />{text.label}</span>;
}

/** Delovni čas z označenim današnjim dnem. */
export function HoursList({ hours }: { hours: Business["hours"] }) {
  const [today, setToday] = useState(-1);
  useEffect(() => setToday(weekday(nowInLjubljana().date)), []);
  return (
    <div className="sp-hours">
      {[1, 2, 3, 4, 5, 6, 0].map((d) => {
        const h = hours[d as 0];
        return (
          <div key={d} className={`${d === today ? "today" : ""}${h ? "" : " closed"}`}>
            <span>{DAY_NAMES[d].charAt(0).toUpperCase() + DAY_NAMES[d].slice(1)}{d === today ? " · danes" : ""}</span>
            <span>{h ? `${h.open} – ${h.close}` : "zaprto"}</span>
          </div>
        );
      })}
    </div>
  );
}
