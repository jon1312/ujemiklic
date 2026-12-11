import Link from "next/link";
import RoiCalculator from "./components/RoiCalculator";
import LeadForm from "./components/LeadForm";
import Footer from "./components/Footer";

const plans = [
  {
    id: "start", name: "Start", price: 59,
    desc: "Za vse, ki med delom ne morejo dvigniti telefona.",
    items: ["Samodejni SMS ob vsakem zgrešenem klicu", "Vaša stran za rezervacijo termina", "Obvestilo o vsaki novi rezervaciji", "Mesečno poročilo: koliko klicev smo ujeli", "Nastavitev v 15 minutah"],
  },
  {
    id: "pro", name: "Pro", price: 149, featured: true,
    desc: "Stranke dobijo odgovore tudi ob 22h.",
    items: ["Vse iz paketa Start", "AI asistent na vaši spletni strani (cene, delovni čas, pogosta vprašanja)", "Odgovarja v slovenščini, angleščini, nemščini …", "Prilagoditev vašim storitvam in cenam", "Prednostna podpora"],
  },
  {
    id: "premium", name: "Premium", price: 299, from: true,
    desc: "AI se oglasi na telefon namesto vas.",
    items: ["Vse iz paketa Pro", "AI telefonska recepcija v slovenščini", "Odgovori na vprašanja in sprejme rezervacijo", "Povzetek vsakega klica po SMS", "Na voljo po testiranju za vaše podjetje"],
  },
];

const faq = [
  { q: "Ali moram zamenjati telefonsko številko?", a: "Ne. Obdržite svojo številko. Na telefonu samo vklopite preusmeritev neodgovorjenih klicev (to vam pokažemo, traja 2 minuti). Če se oglasite, vse deluje kot prej." },
  { q: "Kaj dobi stranka, ki me ne dobi?", a: "V nekaj sekundah prejme SMS v vašem imenu s povezavo, kjer izbere storitev in termin. Vi dobite obvestilo in termin potrdite." },
  { q: "Kaj, če me isti človek kliče večkrat?", a: "Isti klicatelj dobi največ en SMS v 6 urah, zato nikogar ne zasipamo s sporočili." },
  { q: "Ali je to v skladu z zakonodajo (GDPR, AI Act)?", a: "Da. AI asistent se vedno predstavi kot umetna inteligenca, kot to od avgusta 2026 zahteva evropski AI Act. Aplikacija teče na strežnikih v EU (Frankfurt), SMS pošiljamo prek ponudnika Vonage, z vami pa podpišemo pogodbo o obdelavi osebnih podatkov." },
  { q: "Kakšna je vezava?", a: "Brez vezave. Prvi mesec je brezplačen, nato plačujete mesečno in lahko kadarkoli prekinete." },
  { q: "Za koga je to primerno?", a: "Za vse, ki delajo z rokami in ne morejo stalno dvigovati telefona: frizerski in kozmetični saloni, avtoservisi, vulkanizerji, fizioterapevti, zobne ambulante, obrtniki." },
];

export default function Home() {
  return (
    <>
      <div className="wrap nav">
        <Link href="/" className="logo">Ujemi<span>Klic</span></Link>
        <div style={{ display: "flex", gap: 8 }}>
          <Link href="/s/salon-demo" className="btn ghost small">Poglej demo</Link>
          <a href="#kontakt" className="btn small">Brezplačen mesec</a>
        </div>
      </div>

      <header className="wrap hero">
        <span className="pill">Za salone, servise in ambulante</span>
        <h1>Vsak zgrešen klic je<br />stranka, ki gre h konkurenci.</h1>
        <p className="lead">
          Ko imate polne roke dela in se ne morete oglasiti, vaša stranka v nekaj sekundah dobi SMS s povezavo za rezervacijo
          termina. Brez nove številke, brez aplikacije, brez vezave.
        </p>
        <div className="ctas">
          <a href="#kontakt" className="btn">Preizkusi 1 mesec brezplačno</a>
          <Link href="/s/salon-demo" className="btn ghost">Poglej, kaj vidi stranka →</Link>
        </div>
      </header>

      <section className="alt">
        <div className="wrap">
          <h2>Kako deluje</h2>
          <div className="grid g3" style={{ marginTop: 20 }}>
            <div className="card"><div className="step-n">1</div><h3>Stranka vas pokliče</h3><p className="muted">Vi ravno strižete, popravljate avto ali ste pri pacientu. Ne morete se oglasiti.</p></div>
            <div className="card"><div className="step-n">2</div><h3>Takoj dobi SMS</h3><p className="muted">»Pozdravljeni, tukaj Salon X. Trenutno se ne moremo oglasiti. Termin rezervirajte tukaj: …«</p></div>
            <div className="card"><div className="step-n">3</div><h3>Rezervira sama</h3><p className="muted">Izbere storitev in termin, vi dobite obvestilo. Namesto izgubljenega klica imate novo stranko.</p></div>
          </div>
        </div>
      </section>

      <section>
        <div className="wrap">
          <h2>Koliko vas stanejo zgrešeni klici?</h2>
          <p className="muted">Večina ljudi, ki ne dobi odgovora, ne pusti sporočila. Pokliče naslednjega na seznamu.</p>
          <RoiCalculator />
        </div>
      </section>

      <section className="alt">
        <div className="wrap">
          <h2>Primerjava</h2>
          <div className="card" style={{ overflowX: "auto" }}>
            <table className="compare">
              <thead><tr><th></th><th>Telefonski predal</th><th>Receptorka</th><th>UjemiKlic</th></tr></thead>
              <tbody>
                <tr><td>Cena na mesec</td><td>0 €</td><td>1.500 € +</td><td><b>od 59 €</b></td></tr>
                <tr><td>Deluje 24/7</td><td>da</td><td>ne</td><td><b>da</b></td></tr>
                <tr><td>Stranka rezervira sama</td><td>ne</td><td>da</td><td><b>da</b></td></tr>
                <tr><td>Ujame tudi tiste, ki ne pustijo sporočila</td><td>ne</td><td>da</td><td><b>da</b></td></tr>
                <tr><td>Poročilo o zgrešenih klicih</td><td>ne</td><td>ne</td><td><b>da</b></td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section id="paketi">
        <div className="wrap">
          <h2>Paketi</h2>
          <p className="muted">Prvi mesec brezplačno. Brez vezave. Cene na mesec.</p>
          <div className="grid g3" style={{ marginTop: 20 }}>
            {plans.map((p) => (
              <div key={p.id} className={`card plan${p.featured ? " featured" : ""}`}>
                {p.featured && <span className="badge">Najbolj priljubljen</span>}
                <h3>{p.name}</h3>
                <div className="price">{p.from ? <small>od </small> : null}{p.price} €<small> / mesec</small></div>
                <p className="muted small">{p.desc}</p>
                <ul>{p.items.map((i) => <li key={i}>{i}</li>)}</ul>
                <a href="#kontakt" className={`btn${p.featured ? "" : " ghost"}`}>Izberi {p.name}</a>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="alt">
        <div className="wrap" style={{ maxWidth: 780 }}>
          <h2>Pogosta vprašanja</h2>
          {faq.map((f) => (
            <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>
          ))}
        </div>
      </section>

      <section id="kontakt">
        <div className="wrap grid g2" style={{ alignItems: "start" }}>
          <div>
            <h2>Preizkusite brezplačno 1 mesec</h2>
            <p className="muted">Pustite podatke, pokličemo vas in vse nastavimo namesto vas. Po 30 dneh vam pokažemo, koliko klicev smo ujeli. Če niste zadovoljni, ne plačate nič.</p>
            <p className="muted">Želite najprej videti, kako izgleda? <Link href="/s/salon-demo">Odprite demo salona</Link> in preizkusite rezervacijo ter AI asistenta.</p>
          </div>
          <div className="card"><LeadForm /></div>
        </div>
      </section>
      <Footer />
    </>
  );
}
