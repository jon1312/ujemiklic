import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { Fraunces, Geist } from "next/font/google";
import { businesses, getBusiness } from "@/lib/businesses";
import { telHref } from "@/lib/site";
import BookingForm from "./BookingForm";
import ChatWidget from "./ChatWidget";
import { HoursList, OpenStatus } from "./OpenStatus";
import "./salon.css";

const display = Fraunces({ subsets: ["latin", "latin-ext"], variable: "--f-display", axes: ["opsz"], display: "swap" });
const body = Geist({ subsets: ["latin", "latin-ext"], variable: "--f-body", display: "swap" });

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return businesses.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const b = getBusiness((await params).slug);
  if (!b) return {};
  const title = `${b.name} – rezervacija termina`;
  const description = `Rezervirajte termin pri ${b.name} v eni minuti. ${b.address}`;
  return { title, description, openGraph: { title, description } };
}

const initials = (n: string) => n.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();

export default async function BusinessPage({ params }: Props) {
  const b = getBusiness((await params).slug);
  if (!b) notFound();
  const accent = b.accent || "#b4527a";
  const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(b.address)}`;

  return (
    <div className={`sp ${display.variable} ${body.variable}`} style={{ ["--accent" as string]: accent }}>
      {b.demo && (
        <div className="sp-demo">
          <div className="sp-wrap">
            <span><b>Predstavitvena stran.</b> Tako jo vidi stranka, ki dobi SMS.</span>
            <Link href="/">← Nazaj na UjemiKlic</Link>
          </div>
        </div>
      )}

      <header className="sp-hero">
        <div className="sp-wrap">
          <div className="sp-mono sp-rise" aria-hidden="true">{initials(b.name)}</div>
          <div className="sp-rise d1">
            <span className="sp-type">{b.type}</span>
            <h1>{b.name}</h1>
            <div className="sp-meta">
              <OpenStatus hours={b.hours} />
              <a href={maps} target="_blank" rel="noopener noreferrer">{b.address}</a>
              <a href={telHref(b.phone)}>{b.phone}</a>
            </div>
          </div>
          <div className="sp-hero-cta sp-rise d2">
            <a href="#rezervacija" className="sp-btn">Rezerviraj termin</a>
            <a href={telHref(b.phone)} className="sp-btn line">Pokliči</a>
          </div>
        </div>
      </header>

      <main className="sp-wrap sp-main">
        <section className="sp-card sp-book sp-rise d1" id="rezervacija" aria-labelledby="rez-h" style={{ scrollMarginTop: 16 }}>
          <div className="sp-book-head">
            <h2 id="rez-h">Rezervacija termina</h2>
            <span>Traja 1 minuto</span>
          </div>
          <BookingForm business={{ slug: b.slug, name: b.name, hours: b.hours, services: b.services, address: b.address, demo: !!b.demo }} />
        </section>

        <aside className="sp-aside sp-rise d2">
          <div className="sp-card">
            <h3>Delovni čas</h3>
            <HoursList hours={b.hours} />
          </div>
          <div className="sp-card sp-place">
            <h3>Kje smo</h3>
            <p>{b.address}</p>
            <a className="sp-btn line" href={maps} target="_blank" rel="noopener noreferrer">Odpri v Zemljevidih</a>
          </div>
          {b.faq.length > 0 && (
            <div className="sp-card sp-faq">
              <h3>Pogosta vprašanja</h3>
              {b.faq.map((f) => (
                <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>
              ))}
              {b.extraInfo && <p className="sp-extra" style={{ marginTop: 10 }}>{b.extraInfo}</p>}
            </div>
          )}
        </aside>
      </main>

      {b.plan !== "start" && <ChatWidget slug={b.slug} name={b.name} />}

      <footer className="sp-foot">
        <div className="sp-wrap">
          <span>© {new Date().getFullYear()} {b.name}</span>
          <span>Rezervacije omogoča <Link href="/">UjemiKlic</Link> · <Link href="/zasebnost" style={{ fontWeight: 400, color: "inherit" }}>Zasebnost</Link></span>
        </div>
      </footer>
    </div>
  );
}
