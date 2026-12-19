import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/pricing", "/security", "/download", "/roadmap", "/changelog"].map((p) => ({ url: `https://veil.app${p}` }));
}
