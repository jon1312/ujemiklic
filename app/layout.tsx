import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geist = Geist({ subsets: ["latin", "latin-ext"], variable: "--f-body", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.PUBLIC_BASE_URL || "https://ujemiklic.vercel.app"),
  openGraph: { siteName: "UjemiKlic", locale: "sl_SI", type: "website" },
  title: "UjemiKlic – nikoli več zgrešene stranke",
  description:
    "Ko se ne morete oglasiti na telefon, vaša stranka v nekaj sekundah dobi SMS s povezavo za rezervacijo. Za salone, servise in ambulante.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#ffffff" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="sl">
      <body className={geist.variable}>{children}</body>
    </html>
  );
}
