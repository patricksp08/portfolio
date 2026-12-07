import { cacheLife } from "next/cache";

import { parseKnowledge, type Lang } from "@/lib/knowledge";
import { buildPageModel, type PageModel } from "@/lib/page-model";
import { readKnowledgeFiles } from "@/lib/read-knowledge";

export async function getPageModel(lang: Lang): Promise<PageModel> {
  "use cache";
  cacheLife("max");
  const docs = readKnowledgeFiles().map((file) => parseKnowledge(file.file, file.raw));
  return buildPageModel(docs, lang);
}
