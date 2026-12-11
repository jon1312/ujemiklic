import { ImageResponse } from "next/og";
import { businesses, getBusiness } from "@/lib/businesses";

export const alt = "Rezervacija termina";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return businesses.map((b) => ({ slug: b.slug }));
}

// Predogled povezave za stran podjetja (ko stranka deli povezavo iz SMS).
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const b = getBusiness((await params).slug);
  const name = b?.name ?? "Rezervacija termina";
  const accent = b?.accent || "#b4527a";
  const ini = name.split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", gap: 28, padding: 80, background: "#ffffff", fontFamily: "sans-serif" }}>
        <div style={{ width: 110, height: 110, borderRadius: 32, background: accent, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 48, fontWeight: 700 }}>{ini}</div>
        <div style={{ fontSize: 30, color: "#625b52", textTransform: "uppercase", letterSpacing: 3 }}>{b?.type ?? ""}</div>
        <div style={{ fontSize: 84, fontWeight: 700, color: "#0d0c0b", letterSpacing: -2, lineHeight: 1.05 }}>{name}</div>
        <div style={{ display: "flex", alignSelf: "flex-start", background: accent, color: "#fff", fontSize: 32, fontWeight: 700, padding: "16px 30px", borderRadius: 999 }}>Rezerviraj termin</div>
      </div>
    ),
    size,
  );
}
