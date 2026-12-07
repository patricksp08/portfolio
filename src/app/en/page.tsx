import type { Metadata } from "next";

import { Portfolio } from "@/components/portfolio";
import { getPageModel } from "@/lib/load-knowledge";

export async function generateMetadata(): Promise<Metadata> {
  const model = await getPageModel("en");
  return {
    title: `${model.name} — ${model.role}`,
    description: model.lede,
    alternates: {
      canonical: "/en",
      languages: { "pt-BR": "/", en: "/en" },
    },
    openGraph: {
      title: `${model.name} — ${model.role}`,
      description: model.lede,
      locale: "en_US",
      type: "profile",
      url: "/en",
    },
  };
}

export default function EnglishPage() {
  return <Portfolio lang="en" />;
}
