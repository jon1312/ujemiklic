import type { MetadataRoute } from "next";
import { baseUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = baseUrl() || "https://ujemiklic.vercel.app";
  return ["", "/s/salon-demo", "/zasebnost"].map((p) => ({ url: base + p }));
}
