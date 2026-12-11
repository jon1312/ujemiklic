import Link from "next/link";
import { site } from "@/lib/site";

export default function Footer() {
  return (
    <footer>
      <div className="wrap" style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
        <div>
          © {new Date().getFullYear()} {site.brand}
          {site.operatorName ? ` · ${site.operatorName}` : ""}
          {site.operatorAddress ? `, ${site.operatorAddress}` : ""}
        </div>
        <div style={{ display: "flex", gap: 16 }}>
          {site.email && <a href={`mailto:${site.email}`}>{site.email}</a>}
          {site.phone && <a href={`tel:${site.phone.replace(/\s/g, "")}`}>{site.phone}</a>}
          <Link href="/zasebnost">Zasebnost</Link>
        </div>
      </div>
    </footer>
  );
}
