import type { Metadata } from "next";
import Link from "next/link";
import Footer from "../components/Footer";
import { site } from "@/lib/site";
import { Logo } from "../components/landing/Icons";

export const metadata: Metadata = { title: "Politika zasebnosti – UjemiKlic" };

export default function Privacy() {
  const operator = site.operatorName ? `${site.operatorName}${site.operatorAddress ? `, ${site.operatorAddress}` : ""}` : "[ime in naslov ponudnika storitve]";
  return (
    <>
      <div className="wrap doc-nav" style={{ maxWidth: 760 }}>
        <Link href="/" className="logo"><Logo /> <span>Ujemi<b style={{ color: "var(--brand)" }}>Klic</b></span></Link>
        <Link href="/" className="back">← Nazaj na prvo stran</Link>
      </div>
      <main className="wrap doc" style={{ maxWidth: 760, paddingBottom: 60 }}>
        <h1 style={{ fontSize: "2.2rem" }}>Politika zasebnosti</h1>
        <p className="muted small">Zadnja posodobitev: december 2026</p>

        <h3>1. Kdo obdeluje podatke</h3>
        <p>Storitev UjemiKlic zagotavlja {operator}{site.email ? ` (${site.email})` : ""}.
        Za podatke strank, ki rezervirajo termin pri posameznem podjetju (npr. salonu), je upravljavec to podjetje, UjemiKlic pa jih obdeluje kot obdelovalec po pogodbi o obdelavi osebnih podatkov.</p>

        <h3>2. Katere podatke zbiramo</h3>
        <ul>
          <li><b>Rezervacija termina:</b> ime, telefonska številka, izbrana storitev, termin in opomba.</li>
          <li><b>Zgrešeni klici:</b> telefonska številka klicatelja in čas klica, da lahko klicatelju pošljemo SMS s povezavo za rezervacijo in da podjetje lahko pokliče nazaj.</li>
          <li><b>Povpraševanje za storitev UjemiKlic:</b> ime, podjetje, telefon, e-pošta in sporočilo.</li>
          <li><b>Klepet z AI asistentom:</b> vsebina sporočil se pošlje ponudniku jezikovnega modela samo za pripravo odgovora in se pri nas ne shranjuje. V klepet ne vpisujte osebnih podatkov.</li>
        </ul>

        <h3>3. Namen in pravna podlaga</h3>
        <p>Podatke obdelujemo za izvedbo rezervacije oziroma odgovor na povpraševanje (izvajanje pogodbe in vaše soglasje, člen 6(1)(a) in (b) GDPR) ter za obveščanje o zgrešenem klicu (zakoniti interes podjetja, da odgovori klicatelju, člen 6(1)(f) GDPR).</p>

        <h3>4. Hramba</h3>
        <p>Podatke o rezervacijah in zgrešenih klicih hranimo največ 12 mesecev, povpraševanja pa največ 24 mesecev, razen če zakon zahteva drugače.</p>

        <h3>5. Obdelovalci</h3>
        <p>Uporabljamo: Vercel Inc. (gostovanje in shramba), Vonage oz. Twilio (klici in pošiljanje SMS) in ponudnika jezikovnega modela prek Vercel AI Gateway (AI asistent). Kjer se podatki prenašajo izven EU, se prenos izvaja na podlagi standardnih pogodbenih klavzul.</p>

        <h3>6. Umetna inteligenca</h3>
        <p>AI asistent je umetna inteligenca in se tako tudi predstavi (Uredba EU o umetni inteligenci, člen 50). Ne sprejema odločitev, ki bi imele pravne učinke za vas. Termine potrdi podjetje.</p>

        <h3>7. Vaše pravice</h3>
        <p>Imate pravico do dostopa, popravka, izbrisa, omejitve obdelave in ugovora ter pravico, da kadarkoli prekličete soglasje. Pišite nam{site.email ? <> na <a href={`mailto:${site.email}`}>{site.email}</a></> : ""}. Pritožbo lahko vložite pri Informacijskem pooblaščencu RS (www.ip-rs.si).</p>
      </main>
      <Footer />
    </>
  );
}
