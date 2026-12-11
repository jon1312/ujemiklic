import { Calendar, Check, PhoneMissed } from "./Icons";

/** Animiran prikaz: zgrešen klic → SMS → rezervacija → obvestilo lastniku. Čisti CSS, brez JS. */
export default function PhoneDemo() {
  return (
    <div className="lp-stage" role="img" aria-label="Primer: stranka pokliče salon, ki se ne oglasi. V nekaj sekundah dobi SMS s povezavo, rezervira termin, salon pa dobi obvestilo o novi rezervaciji.">
      <div className="lp-tilt">
      <div className="lp-phone" aria-hidden="true">
        <div className="lp-screen">
          <div className="lp-island" />
          <div className="lp-status"><span>14:02</span><span>5G</span></div>
          <div className="lp-thread-head">
            <div className="lp-avatar">SA</div>
            <span>Salon Ana</span>
          </div>
          <div className="lp-thread lp-seq">
            <div className="lp-call lp-s1"><PhoneMissed /> Klic ni bil odgovorjen · 14:02</div>
            <div className="lp-typing lp-s2"><i /><i /><i /></div>
            <div className="lp-bubble lp-s3">
              Salon Ana: zdaj se ne moremo oglasiti. Termin rezervirajte tu: <u>ujemiklic.vercel.app/s/ana</u> Poklicemo vas nazaj.
            </div>
            <div className="lp-booked lp-s4">
              <small>Rezervacija oddana</small>
              <b>Žensko striženje</b>
              <span>Petek, 10:30 · 45 min</span>
            </div>
            <div className="lp-bubble lp-s5">Salon Ana: termin potrjen. Petek ob 10:30. Se vidimo!</div>
          </div>
          <div className="lp-compose"><span>Besedilno sporočilo</span><i /></div>
        </div>
      </div>
      <div className="lp-toast lp-s6" aria-hidden="true">
        <span className="lp-toast-tag">Vaš telefon</span>
        <div className="lp-toast-ic" style={{ color: "#fff" }}><Calendar /></div>
        <div><b>Nova rezervacija</b><span>Maja K. · Žensko striženje · pet 10:30</span></div>
      </div>
      <div className="lp-chip lp-s3" aria-hidden="true"><Check size={13} /> SMS poslan v 4 s</div>
      </div>
    </div>
  );
}
