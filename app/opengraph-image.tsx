import { ImageResponse } from "next/og";

export const alt = "UjemiKlic: ko se ne morete oglasiti, stranka dobi SMS s povezavo za rezervacijo.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Predogled povezave (WhatsApp, Facebook, Messenger, Viber …).
export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#f7f4ee", padding: 72, fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ width: 56, height: 56, borderRadius: 14, background: "#c94b22", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width="34" height="34" viewBox="0 0 64 64"><path d="M22 14c2 0 3 1 4 3l3 7c1 2 0 4-1 5l-3 3c2 5 6 9 11 11l3-3c1-1 3-2 5-1l7 3c2 1 3 2 3 4v6c0 3-2 5-5 5C29 57 7 35 7 19c0-3 2-5 5-5z" fill="#fff" /></svg>
            </div>
            <div style={{ display: "flex", fontSize: 34, fontWeight: 700, color: "#17140f" }}>Ujemi<span style={{ color: "#c94b22" }}>Klic</span></div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
            <div style={{ fontSize: 76, lineHeight: 1.05, color: "#17140f", fontWeight: 700, letterSpacing: -2, maxWidth: 760 }}>Ne morete se oglasiti?</div>
            <div style={{ fontSize: 76, lineHeight: 1.05, color: "#c94b22", fontWeight: 700, letterSpacing: -2, maxWidth: 760 }}>Stranka vseeno rezervira.</div>
          </div>
          <div style={{ display: "flex", gap: 28, fontSize: 26, color: "#5e574d" }}>
            <span>SMS ob zgrešenem klicu</span><span>·</span><span>1 mesec brezplačno</span><span>·</span><span>Brez vezave</span>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", width: 300 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 14, background: "#17140f", borderRadius: 40, padding: 22, height: 470 }}>
            <div style={{ display: "flex", background: "#2c2620", color: "#d8cfc1", borderRadius: 999, fontSize: 17, padding: "8px 16px", alignSelf: "center" }}>Klic ni bil odgovorjen</div>
            <div style={{ display: "flex", background: "#fbfaf8", color: "#17140f", borderRadius: 22, fontSize: 19, lineHeight: 1.35, padding: 18 }}>Salon Ana: zdaj se ne moremo oglasiti. Termin rezervirajte tu: povezava</div>
            <div style={{ display: "flex", flexDirection: "column", background: "#fbfaf8", borderRadius: 18, padding: 16 }}>
              <span style={{ fontSize: 15, color: "#2f7a4f", fontWeight: 700 }}>REZERVACIJA ODDANA</span>
              <span style={{ fontSize: 21, color: "#17140f", fontWeight: 700 }}>Petek, 10:30</span>
            </div>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
