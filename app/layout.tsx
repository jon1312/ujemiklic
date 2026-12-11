import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.PUBLIC_BASE_URL || "https://ujemiklic.vercel.app"),
  openGraph: { siteName: "UjemiKlic", locale: "sl_SI", type: "website" },
  title: "UjemiKlic – nikoli več zgrešene stranke",
  description:
    "Ko se ne morete oglasiti na telefon, vaša stranka v nekaj sekundah dobi SMS s povezavo za rezervacijo. Za salone, servise in ambulante.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#e2572c" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="sl">
      <body>{children}</body>
    </html>
  );
}
