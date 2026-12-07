import type { Metadata } from "next";

import { Portfolio } from "@/components/portfolio";
import { getPageModel } from "@/lib/load-knowledge";

export async function generateMetadata(): Promise<Metadata> {
  const model = await getPageModel("pt");
  return {
    title: `${model.name} — ${model.role}`,
    description: model.lede,
    alternates: {
      canonical: "/",
      languages: { "pt-BR": "/", en: "/en" },
    },
    openGraph: {
      title: `${model.name} — ${model.role}`,
      description: model.lede,
      locale: "pt_BR",
      type: "profile",
      url: "/",
    },
  };
}

export default function Page() {
  return <Portfolio lang="pt" />;
}
