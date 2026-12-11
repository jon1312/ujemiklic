import { Check, Phone, PhoneMissed } from "./Icons";

export function CallVisual() {
  return (
    <div className="lp-vis lp-vis-call" aria-hidden="true">
      <div className="lp-ring"><span /><span /><i><Phone size={20} /></i></div>
      <b>Dohodni klic</b>
      <small>041 234 567</small>
      <em className="lp-vis-tag"><PhoneMissed size={12} /> Ni odgovora</em>
    </div>
  );
}

export function SmsVisual() {
  return (
    <div className="lp-vis lp-vis-sms" aria-hidden="true">
      <div className="lp-vis-bubble"><b>Salon Ana</b>Zdaj se ne moremo oglasiti. Termin rezervirajte tu: <u>povezava</u></div>
      <small className="lp-vis-time">Dostavljeno · 4 s po klicu</small>
    </div>
  );
}

export function BookVisual() {
  const slots = ["9:00", "9:30", "10:00", "10:30", "11:00", "11:30"];
  return (
    <div className="lp-vis lp-vis-book" aria-hidden="true">
      <div className="lp-vis-days"><span>Čet 17</span><span className="on">Pet 18</span><span>Sob 19</span></div>
      <div className="lp-vis-slots">{slots.map((s) => <span key={s} className={s === "10:30" ? "on" : s === "9:30" ? "off" : ""}>{s}</span>)}</div>
      <em className="lp-vis-ok"><Check size={13} /> Rezervirano</em>
    </div>
  );
}
