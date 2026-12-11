import Link from "next/link";
import { Logo } from "./components/landing/Icons";

export default function NotFound() {
  return (
    <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24, textAlign: "center" }}>
      <div style={{ display: "grid", gap: 18, justifyItems: "center", maxWidth: 440 }}>
        <Logo />
        <p style={{ margin: 0, fontSize: ".9rem", fontWeight: 600, color: "var(--brand)" }}>Napaka 404</p>
        <h1 style={{ margin: 0, fontSize: "2.2rem", fontWeight: 600, letterSpacing: "-0.035em" }}>Te strani ni.</h1>
        <p style={{ margin: 0, color: "var(--muted)" }}>Povezava je morda napačna ali pa stran ne obstaja več. Če ste iskali stran za rezervacijo, preverite povezavo iz SMS sporočila.</p>
        <Link href="/" className="btn" style={{ marginTop: 6, padding: "14px 24px" }}>Na prvo stran</Link>
      </div>
    </main>
  );
}
