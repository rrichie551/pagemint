import type { MetadataRoute } from "next";
import { USE_CASES } from "@/lib/usecases";
import { appUrl } from "@/lib/config";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = appUrl();
  const now = new Date();
  return [
    { url: `${base}/`, lastModified: now, priority: 1 },
    { url: `${base}/pricing`, lastModified: now, priority: 0.8 },
    { url: `${base}/tools/ebook-title-generator`, lastModified: now, priority: 0.8 },
    { url: `${base}/try`, lastModified: now, priority: 0.8 },
    { url: `${base}/affiliates`, lastModified: now, priority: 0.5 },
    ...USE_CASES.map((u) => ({ url: `${base}/for/${u.slug}`, lastModified: now, priority: 0.9 })),
    { url: `${base}/terms`, lastModified: now, priority: 0.2 },
    { url: `${base}/privacy`, lastModified: now, priority: 0.2 },
  ];
}
