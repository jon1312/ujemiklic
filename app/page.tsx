import Link from "next/link";
import { Geist } from "next/font/google";
import RoiCalculator from "./components/RoiCalculator";
import LeadForm from "./components/LeadForm";
import PhoneDemo from "./components/landing/PhoneDemo";
import Motion from "./components/landing/Motion";
import SmsPreview from "./components/landing/SmsPreview";
import { BookVisual, CallVisual, SmsVisual } from "./components/landing/StepVisuals";
import { Arrow, Bot, Check, Doc, Logo, Msg, NoApp, Phone, Shield, Sim } from "./components/landing/Icons";
import { site, telHref } from "@/lib/site";
import "./landing.css";

const body = Geist({ subsets: ["latin", "latin-ext"], variable: "--f-body", display: "swap" });

const plans = [
  {
    id: "start", name: "Start", price: "99", note: null as string | null, perDay: null as string | null,
    desc: "Nobena stranka več ne ostane brez odgovora.",
    items: ["SMS ob vsakem neodgovorjenem klicu", "Vaša stran za rezervacijo termina", "Obvestilo o vsaki novi rezervaciji", "Mesečno poročilo o ujetih klicih"],
  },
  {
    id: "pro", name: "Pro", price: "149", note: "Najbolj priljubljen", hot: true, perDay: "Manj kot 5 € na dan",
    desc: "Stranke dobijo odgovor tudi ob 22h.",
    items: ["Vse iz paketa Start", "AI asistent na vaši strani: cene, delovni čas, vprašanja", "Odgovarja v slovenščini in angleščini", "Prilagojen vašim storitvam in cenam"],
  },
  {
    id: "premium", name: "Premium", price: "349", note: "V pripravi", soon: true, perDay: null,
    desc: "AI se oglasi na telefon namesto vas.",
    items: ["Vse iz paketa Pro", "Telefonska recepcija v slovenščini", "Sprejme rezervacijo med klicem", "Povzetek vsakega klica"],
  },
];

const faq = [
  { q: "Ali moram zamenjati telefonsko številko?", a: "Ne. Obdržite svojo številko. Na telefonu vklopite preusmeritev neodgovorjenih klicev, kar vam pokažemo v dveh minutah. Ko se oglasite, je vse kot prej." },
  { q: "Kaj točno dobi stranka?", a: "SMS v imenu vašega podjetja s povezavo na vašo stran, kjer izbere storitev in prost termin. Vi dobite obvestilo in termin potrdite." },
  { q: "Ali stranke ne bo motilo?", a: "Isti klicatelj dobi največ en SMS v šestih urah. SMS gre samo na mobilne številke in samo, ko se res ne oglasite." },
  { q: "Kaj pa GDPR in umetna inteligenca?", a: "Aplikacija teče na strežnikih v EU (Frankfurt), z vami podpišemo pogodbo o obdelavi osebnih podatkov. AI asistent se vedno predstavi kot umetna inteligenca, kot zahteva evropski AI Act." },
  { q: "Koliko stane in kakšna je vezava?", a: "Prvi mesec stane samo 19 €, izdelava strani in nastavitev sta vključeni. To povrne že ena ujeta stranka. Nato plačujete mesečno po računu in lahko kadarkoli prekinete." },
  { q: "Za koga je primerno?", a: "Za vse, ki delajo z rokami: frizerski in kozmetični saloni, avtoservisi, vulkanizerji, fizioterapevti, ambulante in obrtniki." },
];

const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "UK";

export default function Home() {
  return (
    <div className={`lp ${body.variable}`}>
      <Motion />
      <a href="#kako" className="lp-skip">Preskoči na vsebino</a>

      <nav className="lp-nav" aria-label="Glavna navigacija">
        <div className="lp-wrap">
          <Link href="/" className="lp-logo" aria-label="UjemiKlic, domov"><Logo /> <span>Ujemi<b>Klic</b></span></Link>
          <div className="lp-links">
            <a href="#kako">Kako deluje</a>
            <a href="#cene">Cene</a>
            <Link href="/s/salon-demo">Primer strani</Link>
            <a href="#vprasanja">Vprašanja</a>
          </div>
          <a href="#zacni" className="lp-btn sm">Začnite za 19 €</a>
        </div>
      </nav>

      <header className="lp-hero">
        <div className="lp-wrap">
          <div className="lp-hero-copy">
            <span className="lp-eyebrow">Za salone, servise in ambulante</span>
            <h1 className="lp-h1"><span className="ln"><span>Ne morete se oglasiti?</span></span> <span className="ln"><span><em>Stranka vseeno rezervira.</em></span></span></h1>
            <p className="lead">
              Ko ne dvignete telefona, klicatelj v nekaj sekundah dobi SMS s povezavo za rezervacijo termina.
              Vi delate naprej, termin samo potrdite.
            </p>
            <div className="lp-ctas">
              <a href="#zacni" className="lp-btn brand">Prvi mesec za 19 € <Arrow /></a>
              <Link href="/s/salon-demo" className="lp-btn line">Poglejte primer strani</Link>
            </div>
            <ul className="lp-assure">
              <li><Check /> Ista telefonska številka</li>
              <li><Check /> Brez vezave</li>
              <li><Check /> Nastavimo namesto vas</li>
            </ul>
          </div>
          <PhoneDemo />
        </div>
      </header>

      <div className="lp-marquee" aria-label="Za koga je UjemiKlic">
        <div className="lp-marquee-track">
          {[0, 1].map((k) => (
            <div key={k} style={{ display: "flex" }} aria-hidden={k === 1}>
              {["Frizerski saloni", "Kozmetični saloni", "Avtoservisi", "Vulkanizerji", "Fizioterapevti", "Zobne ambulante", "Masažni saloni", "Pedikerji", "Obrtniki", "Veterinarji"].map((t) => <span key={t}>{t}</span>)}
            </div>
          ))}
        </div>
      </div>

      <section className="lp-strip" aria-label="Na kratko">
        <div className="lp-wrap">
          <div className="lp-fact" data-reveal><b>V nekaj sekundah</b><span>pride SMS po zgrešenem klicu</span></div>
          <div className="lp-fact" data-reveal style={{ ["--d" as string]: ".08s" }}><b>15 minut</b><span>traja nastavitev, naredimo jo mi</span></div>
          <div className="lp-fact" data-reveal style={{ ["--d" as string]: ".16s" }}><b>19 €</b><span>prvi mesec, izdelava strani vključena</span></div>
          <div className="lp-fact" data-reveal style={{ ["--d" as string]: ".24s" }}><b>EU</b><span>strežniki v Frankfurtu, skladno z GDPR</span></div>
        </div>
      </section>

      <section id="kako" className="lp-sec">
        <div className="lp-wrap">
          <div className="lp-head" data-reveal>
            <span className="lp-eyebrow">Kako deluje</span>
            <h2>Trije koraki. <em>Vi ne naredite nič.</em></h2>
          </div>
          <div className="lp-steps vis">
            <div className="lp-step" data-reveal><div className="lp-stepcard"><CallVisual /><div className="txt"><h3>Stranka pokliče</h3><p>Vi ste ravno pri stranki, pod avtom ali pri pacientu in se ne morete oglasiti.</p></div></div></div>
            <div className="lp-step" data-reveal style={{ ["--d" as string]: ".1s" }}><div className="lp-stepcard"><SmsVisual /><div className="txt"><h3>Takoj dobi SMS</h3><p>V imenu vašega podjetja, s povezavo na vašo stran za rezervacijo termina.</p></div></div></div>
            <div className="lp-step" data-reveal style={{ ["--d" as string]: ".2s" }}><div className="lp-stepcard"><BookVisual /><div className="txt"><h3>Rezervira sama</h3><p>Izbere storitev in prost termin. Vi dobite obvestilo in termin potrdite.</p></div></div></div>
          </div>
        </div>
      </section>

      <section className="lp-sec" style={{ paddingTop: 0 }}>
        <div className="lp-wrap">
          <div className="lp-head" data-reveal>
            <span className="lp-eyebrow">Preizkusite</span>
            <h2>Takšen SMS dobi vaša stranka.</h2>
            <p>Vpišite ime svojega podjetja in poglejte sporočilo.</p>
          </div>
          <div data-reveal><SmsPreview /></div>
        </div>
      </section>

      <section className="lp-sec" style={{ paddingTop: 0 }}>
        <div className="lp-wrap lp-split">
          <div className="lp-head" data-reveal>
            <span className="lp-eyebrow">Za vas</span>
            <h2>Pri vašem delu se <em>nič ne spremeni.</em></h2>
            <p>Brez novih naprav, programov in učenja. Vse nastavimo mi, vi samo vklopite preusmeritev klicev.</p>
          </div>
          <div className="lp-list">
            <div className="lp-item" data-reveal><span className="ic"><Sim /></span><div><h3>Obdržite svojo številko</h3><p>Stranke kličejo isto številko kot do zdaj. Nove številke ne rabite.</p></div></div>
            <div className="lp-item" data-reveal><span className="ic"><Phone /></span><div><h3>Ko se oglasite, je vse kot prej</h3><p>SMS gre samo takrat, ko klica ne sprejmete.</p></div></div>
            <div className="lp-item" data-reveal><span className="ic"><NoApp /></span><div><h3>Brez aplikacije</h3><p>Ne vi ne vaše stranke ne nameščate ničesar. Deluje na vsakem telefonu.</p></div></div>
            <div className="lp-item" data-reveal><span className="ic"><Msg /></span><div><h3>Brez nadlegovanja</h3><p>Isti klicatelj dobi največ en SMS v šestih urah.</p></div></div>
          </div>
        </div>
      </section>

      <section id="cene" className="lp-sec lp-alt">
        <div className="lp-wrap">
          <div className="lp-head" data-reveal>
            <span className="lp-eyebrow">Cene</span>
            <h2>Preprosto. <em>Prvi mesec samo 19 €.</em></h2>
            <p>Cene so na mesec. Brez vezave, brez skritih stroškov.</p>
          </div>
          <div className="lp-plans">
            {plans.map((p, i) => (
              <div key={p.id} className={`lp-plan${p.hot ? " hot" : ""}${p.soon ? " soon" : ""}`} data-reveal style={{ ["--d" as string]: `${i * 0.08}s` }}>
                <div className="lp-plan-top">
                  <span className="lp-plan-name">{p.name}</span>
                  {p.note && <span className={`lp-tag${p.soon ? " muted" : ""}`}>{p.note}</span>}
                </div>
                <div className="lp-price">{p.soon && <small style={{ marginLeft: 0, marginRight: 4 }}>od</small>}{p.price} €<small>/ mesec</small></div>
                {p.perDay && <span className="lp-perday">{p.perDay}</span>}
                {!p.soon && <div className="lp-offer"><span className="lp-free"><Check size={14} /> Prvi mesec 19 €</span><span className="lp-setup">Izdelava strani in nastavitev <s>299 €</s> <b>0 €</b></span><span className="lp-payback">Prvi mesec povrne že ena ujeta stranka.</span></div>}
                <p className="lp-plan-desc">{p.desc}</p>
                <ul>{p.items.map((it) => <li key={it}><Check />{it}</li>)}</ul>
                <a href="#zacni" data-plan={p.id} className={`lp-btn${p.hot ? "" : " line"}`}>{p.soon ? "Na čakalno listo" : `Začnite s paketom ${p.name}`}</a>
              </div>
            ))}
          </div>
          <p className="lp-plans-note">Plačilo po računu, enkrat na mesec. Kadarkoli lahko prekinete.</p>
        </div>
      </section>

      <section id="izracun" className="lp-sec">
        <div className="lp-wrap">
          <div className="lp-head" data-reveal>
            <span className="lp-eyebrow">Izračun</span>
            <h2>Koliko vas stanejo <em>neodgovorjeni klici?</em></h2>
            <p>Kdor ne dobi odgovora, redko pusti sporočilo. Običajno pokliče naslednjega na seznamu.</p>
          </div>
          <div data-reveal><RoiCalculator /></div>
        </div>
      </section>

      <section className="lp-sec lp-alt">
        <div className="lp-wrap">
          <div className="lp-head" data-reveal>
            <span className="lp-eyebrow">Zaupanje</span>
            <h2>Kdo stoji za UjemiKlic?</h2>
          </div>
          <div className="lp-trust">
            <div className="lp-who" data-reveal>
              <div className="lp-who-row">
                <span className="lp-mono">{initials(site.operatorName)}</span>
                <div><b>{site.operatorName || "UjemiKlic"}</b><p style={{ fontSize: ".95rem" }}>{site.operatorAddress || "Slovenija"}</p></div>
              </div>
              <p>UjemiKlic je slovenska storitev za mala podjetja. Vse nastavimo osebno in smo vam na voljo tudi po tem.</p>
              <p>
                Vprašanja? Pišite na {site.email ? <a href={`mailto:${site.email}`}>{site.email}</a> : "nas"}
                {site.phone ? <> ali pokličite <a href={telHref(site.phone)}>{site.phone}</a></> : null}. Odgovorimo v enem delovnem dnevu.
              </p>
            </div>
            <div className="lp-badges">
              <div className="lp-badge" data-reveal><span className="ic"><Shield /></span><div><b>Podatki ostanejo v EU</b><span>Aplikacija teče na strežnikih v Frankfurtu.</span></div></div>
              <div className="lp-badge" data-reveal style={{ ["--d" as string]: ".08s" }}><span className="ic"><Doc /></span><div><b>Pogodba o obdelavi podatkov</b><span>Z vsakim podjetjem jo podpišemo, kot zahteva GDPR.</span></div></div>
              <div className="lp-badge" data-reveal style={{ ["--d" as string]: ".16s" }}><span className="ic"><Bot /></span><div><b>AI se predstavi kot AI</b><span>Skladno z evropsko uredbo o umetni inteligenci.</span></div></div>
            </div>
          </div>
        </div>
      </section>

      <section id="vprasanja" className="lp-sec">
        <div className="lp-wrap">
          <div className="lp-head" data-reveal style={{ marginInline: "auto", textAlign: "center", justifyItems: "center" }}>
            <span className="lp-eyebrow">Vprašanja</span>
            <h2>Pogosta vprašanja</h2>
          </div>
          <div className="lp-faq" data-reveal>
            {faq.map((f) => (
              <details key={f.q}><summary>{f.q}<span className="pm" aria-hidden="true" /></summary><p>{f.a}</p></details>
            ))}
          </div>
        </div>
      </section>

      <section id="zacni" className="lp-sec lp-final">
        <div className="lp-wrap">
          <div className="lp-final-copy">
            <span className="lp-eyebrow">Začnite</span>
            <h2>Prvi mesec <em>za samo 19 €.</em></h2>
            <p>Pustite podatke in pokličemo vas. Po 30 dneh vam pokažemo, koliko klicev smo ujeli, vi pa se odločite, ali nadaljujete. Brez vezave.</p>
            <ol>
              <li>Pokličemo vas v enem delovnem dnevu.</li>
              <li>V 15 minutah skupaj nastavimo vašo stran in SMS.</li>
              <li>Vklopite preusmeritev klicev in to je to.</li>
            </ol>
            <p style={{ fontSize: ".98rem" }}>Najprej bi radi videli? <Link href="/s/salon-demo">Odprite primer strani salona</Link>.</p>
          </div>
          <div className="lp-form" data-reveal><LeadForm /></div>
        </div>
      </section>

      <div className="lp-mcta">
        <a href="#zacni" className="lp-btn brand">Prvi mesec za 19 € <Arrow /></a>
        {site.phone && <a href={telHref(site.phone)} className="lp-btn ghost" aria-label={`Pokličite ${site.phone}`}><Phone size={20} /></a>}
      </div>

      <footer className="lp-foot">
        <div className="lp-wrap">
          <span>© {new Date().getFullYear()} {site.brand}{site.operatorName ? ` · ${site.operatorName}` : ""}{site.operatorAddress ? `, ${site.operatorAddress}` : ""}</span>
          <nav aria-label="Noga">
            {site.phone && <a href={telHref(site.phone)}>{site.phone}</a>}
            {site.email && <a href={`mailto:${site.email}`}>{site.email}</a>}
            <Link href="/s/salon-demo">Primer strani</Link>
            <Link href="/zasebnost">Zasebnost</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
