export type Lang = "pt" | "en";

export type KnowledgeSection = {
  heading: string;
  bullets: string[];
  paragraphs: string[];
};

export type KnowledgeDoc = {
  file: string;
  title: string;
  lang: Lang;
  tags: string[];
  sections: KnowledgeSection[];
};

export function parseKnowledge(file: string, raw: string): KnowledgeDoc {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  const data: Record<string, string> = {};
  const body = match ? raw.slice(match[0].length) : raw;

  if (match) {
    for (const line of match[1].split(/\r?\n/)) {
      const separator = line.indexOf(":");
      if (separator === -1) continue;
      const key = line.slice(0, separator).trim();
      let value = line.slice(separator + 1).trim();
      if (value.startsWith("[") && value.endsWith("]")) {
        value = value.slice(1, -1);
      }
      data[key] = value;
    }
  }

  const sections: KnowledgeSection[] = [];
  let current: KnowledgeSection | null = null;

  const ensure = () => {
    if (!current) {
      current = {
        heading: data.title ?? file,
        bullets: [],
        paragraphs: [],
      };
      sections.push(current);
    }
    return current;
  };

  for (const line of body.split(/\r?\n/)) {
    const heading = /^(#{1,3})\s+(.+)$/.exec(line);
    if (heading) {
      current = { heading: heading[2].trim(), bullets: [], paragraphs: [] };
      sections.push(current);
      continue;
    }

    const bullet = /^-\s+(.+)$/.exec(line);
    if (bullet) {
      ensure().bullets.push(bullet[1].trim());
      continue;
    }

    if (line.trim()) {
      ensure().paragraphs.push(line.trim());
    }
  }

  const lang: Lang = data.lang === "en" ? "en" : "pt";

  return {
    file: file.replaceAll("\\", "/"),
    title: data.title ?? file,
    lang,
    tags: (data.tags ?? "")
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean),
    sections,
  };
}
