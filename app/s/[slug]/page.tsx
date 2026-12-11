import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { businesses, getBusiness, DAY_NAMES, priceText } from "@/lib/businesses";
import BookingForm from "./BookingForm";
import ChatWidget from "./ChatWidget";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return businesses.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const b = getBusiness((await params).slug);
  if (!b) return {};
  return { title: `${b.name} – rezervacija termina`, description: `Rezervirajte termin pri ${b.name}. ${b.address}` };
}

export default async function BusinessPage({ params }: Props) {
  const b = getBusiness((await params).slug);
  if (!b) notFound();
  const accent = b.accent || "#e2572c";

  return (
    <div style={{ ["--accent" as string]: accent, ["--brand" as string]: accent }}>
      {b.demo && (
        <div className="demo-bar">
          To je predstavitvena stran. Tako jo vidi stranka, ki dobi SMS. <Link href="/">Nazaj na UjemiKlic</Link>
        </div>
      )}
      <header className="wrap hero" style={{ paddingBottom: 24 }}>
        <span className="pill" style={{ background: "#f6e9ef", color: accent }}>{b.type}</span>
        <h1>{b.name}</h1>
        <p className="lead">{b.address} · <a href={`tel:${b.phone.replace(/\s/g, "")}`}>{b.phone}</a></p>
      </header>

      <main className="wrap grid g2" style={{ alignItems: "start", paddingBottom: 64 }}>
        <div className="card" id="rezervacija">
          <h2 style={{ fontSize: "1.5rem" }}>Rezerviraj termin</h2>
          <BookingForm business={{ slug: b.slug, name: b.name, hours: b.hours, services: b.services, demo: !!b.demo }} />
        </div>
        <div className="grid" style={{ gap: 18 }}>
          <div className="card">
            <h3>Storitve in cene</h3>
            {b.services.map((s) => (
              <div className="svc" key={s.name}>
                <span>{s.name} <span className="muted small">· {s.durationMin} min</span></span>
                <b>{priceText(s)}</b>
              </div>
            ))}
            {b.extraInfo && <p className="small muted" style={{ marginTop: 10 }}>{b.extraInfo}</p>}
          </div>
          <div className="card">
            <h3>Delovni čas</h3>
            {[1, 2, 3, 4, 5, 6, 0].map((d) => {
              const h = b.hours[d as 0];
              return (
                <div className="svc" key={d}>
                  <span style={{ textTransform: "capitalize" }}>{DAY_NAMES[d]}</span>
                  <span>{h ? `${h.open} – ${h.close}` : "zaprto"}</span>
                </div>
              );
            })}
          </div>
        </div>
      </main>
      {b.plan !== "start" && <ChatWidget slug={b.slug} name={b.name} />}
      <footer><div className="wrap small">Rezervacije omogoča <Link href="/">UjemiKlic</Link> · <Link href="/zasebnost">Zasebnost</Link></div></footer>
    </div>
  );
}
