import type { MetadataRoute } from "next";
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] }],
    sitemap: `${process.env.PUBLIC_BASE_URL || "https://ujemiklic.vercel.app"}/sitemap.xml`,
  };
}
