import type { MetadataRoute } from "next";

import { siteUrl } from "@/lib/links";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  return [
    {
      url: base,
      alternates: { languages: { "pt-BR": base, en: `${base}/en` } },
    },
    {
      url: `${base}/en`,
      alternates: { languages: { "pt-BR": base, en: `${base}/en` } },
    },
  ];
}
