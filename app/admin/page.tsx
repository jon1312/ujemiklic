import type { Metadata } from "next";
import { cookies } from "next/headers";
import { ADMIN_COOKIE, adminToken, safeEqual } from "@/lib/adminAuth";
import { listRecords, storeConfigured } from "@/lib/store";
import { smsConfigured, smsProvider } from "@/lib/sms";
import { businesses } from "@/lib/businesses";

export const metadata: Metadata = { title: "Admin – UjemiKlic", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

async function authorized(): Promise<boolean> {
  const token = adminToken();
  const c = (await cookies()).get(ADMIN_COOKIE)?.value;
  return Boolean(token && c && safeEqual(c, token));
}

type Rec = Record<string, unknown>;
const fmt = (iso: unknown) =>
  typeof iso === "string" ? new Date(iso).toLocaleString("sl-SI", { timeZone: "Europe/Ljubljana" }) : "";

export default async function Admin({ searchParams }: { searchParams: Promise<{ napaka?: string; sms?: string }> }) {
  const { napaka, sms } = await searchParams;
  if (!(await authorized())) {
    return (
      <main className="wrap" style={{ maxWidth: 420, padding: "80px 20px" }}>
        <h1 style={{ fontSize: "1.6rem" }}>Admin</h1>
        {!process.env.ADMIN_KEY && <p className="notice err">ADMIN_KEY ni nastavljen v okolju.</p>}
        {napaka && <p className="notice err">Napačno geslo.</p>}
        <form method="post" action="/api/admin-login">
          <label htmlFor="key">Geslo</label>
          <input id="key" name="key" type="password" required />
          <button className="btn" style={{ marginTop: 12 }}>Vstopi</button>
        </form>
      </main>
    );
  }

  const [leads, bookings, missed] = await Promise.all([listRecords("lead"), listRecords("booking"), listRecords("missed", 1000)]);
  const monthAgo = Date.now() - 30 * 86400_000;
  const recent = (r: Rec) => typeof r.createdAt === "string" && Date.parse(r.createdAt) > monthAgo;

  return (
    <main className="wrap" style={{ padding: "32px 20px 80px" }}>
      <h1 style={{ fontSize: "1.8rem" }}>UjemiKlic – pregled</h1>
      <p className="small muted">
        Shramba: {storeConfigured() ? "✅" : "❌ ni nastavljena"} · SMS ({smsProvider() || "ni ponudnika"}): {smsConfigured() ? "✅" : "❌ ni nastavljen"} · AI: prek Vercel AI Gateway
      </p>

      <form method="post" action="/admin/test-sms" style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", marginTop: 12 }}>
        <input name="to" type="tel" placeholder={process.env.OWNER_PHONE || "+386 …"} style={{ maxWidth: 220 }} />
        <button className="btn">Pošlji testni SMS</button>
        {sms && (
          <span className={`notice ${sms === "ok" ? "" : "err"}`}>
            {sms === "ok" ? "SMS poslan ✅" : `SMS ni poslan: ${sms}`}
          </span>
        )}
      </form>

      <h2 style={{ fontSize: "1.3rem", marginTop: 28 }}>Poročilo za stranke (zadnjih 30 dni)</h2>
      <div className="card" style={{ overflowX: "auto" }}>
        <table>
          <thead><tr><th>Podjetje</th><th>Zgrešeni klici</th><th>Poslani SMS</th><th>Rezervacije</th></tr></thead>
          <tbody>
            {businesses.filter((b) => !b.demo).map((b) => {
              const m = missed.filter((r) => r.business === b.slug && recent(r));
              const bk = bookings.filter((r) => r.business === b.slug && recent(r));
              return (
                <tr key={b.slug}><td>{b.name}</td><td>{m.length}</td><td>{m.filter((r) => r.smsSent).length}</td><td>{bk.length}</td></tr>
              );
            })}
            {businesses.every((b) => b.demo) && <tr><td colSpan={4} className="muted">Še ni pravih strank. Dodaj jih v lib/businesses.ts.</td></tr>}
          </tbody>
        </table>
      </div>

      <h2 style={{ fontSize: "1.3rem", marginTop: 28 }}>Povpraševanja ({leads.length})</h2>
      <div className="card" style={{ overflowX: "auto" }}>
        <table>
          <thead><tr><th>Čas</th><th>Ime</th><th>Podjetje</th><th>Telefon</th><th>E-pošta</th><th>Paket</th><th>Sporočilo</th></tr></thead>
          <tbody>
            {leads.map((r, i) => (
              <tr key={i}>
                <td>{fmt(r.createdAt)}</td><td>{String(r.name ?? "")}</td><td>{String(r.company ?? "")}</td>
                <td><a href={`tel:${String(r.phone ?? "")}`}>{String(r.phone ?? "")}</a></td><td>{String(r.email ?? "")}</td>
                <td>{String(r.plan ?? "")}</td><td>{String(r.message ?? "")}</td>
              </tr>
            ))}
            {!leads.length && <tr><td colSpan={7} className="muted">Ni povpraševanj.</td></tr>}
          </tbody>
        </table>
      </div>

      <h2 style={{ fontSize: "1.3rem", marginTop: 28 }}>Rezervacije ({bookings.length})</h2>
      <div className="card" style={{ overflowX: "auto" }}>
        <table>
          <thead><tr><th>Prejeto</th><th>Podjetje</th><th>Termin</th><th>Storitev</th><th>Ime</th><th>Telefon</th><th>Opomba</th></tr></thead>
          <tbody>
            {bookings.map((r, i) => (
              <tr key={i}>
                <td>{fmt(r.createdAt)}</td><td>{String(r.business ?? "")}</td><td>{String(r.date ?? "")} {String(r.time ?? "")}</td>
                <td>{String(r.service ?? "")}</td><td>{String(r.name ?? "")}</td>
                <td><a href={`tel:${String(r.phone ?? "")}`}>{String(r.phone ?? "")}</a></td><td>{String(r.note ?? "")}</td>
              </tr>
            ))}
            {!bookings.length && <tr><td colSpan={7} className="muted">Ni rezervacij.</td></tr>}
          </tbody>
        </table>
      </div>

      <h2 style={{ fontSize: "1.3rem", marginTop: 28 }}>Zgrešeni klici (zadnjih 50)</h2>
      <div className="card" style={{ overflowX: "auto" }}>
        <table>
          <thead><tr><th>Čas</th><th>Podjetje</th><th>Klicatelj</th><th>SMS</th></tr></thead>
          <tbody>
            {missed.slice(0, 50).map((r, i) => (
              <tr key={i}><td>{fmt(r.createdAt)}</td><td>{String(r.business ?? "")}</td><td>{String(r.caller ?? "")}</td><td>{r.smsSent ? "✅" : "—"}</td></tr>
            ))}
            {!missed.length && <tr><td colSpan={4} className="muted">Ni zgrešenih klicev.</td></tr>}
          </tbody>
        </table>
      </div>
    </main>
  );
}
