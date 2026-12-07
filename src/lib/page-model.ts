import {
  parseKnowledge,
  type KnowledgeDoc,
  type KnowledgeSection,
  type Lang,
} from "@/lib/knowledge";

export type Stat = { figure: string; caption: string };
export type Job = {
  file: string;
  org: string;
  period: string;
  role: string;
  bullets: string[];
};
export type Card = { title: string; bullets: string[] };
export type Contact = {
  email: string;
  phone: string;
  phoneHref: string;
  linkedin: string;
  github: string;
};

export type PageModel = {
  lang: Lang;
  name: string;
  role: string;
  lede: string;
  location: string;
  availability: string[];
  languages: string[];
  contact: Contact;
  stats: Stat[];
  jobs: Job[];
  aiLead: string[];
  aiCards: Card[];
  skillGroups: Card[];
  projects: Card[];
  education: Card[];
};

const FILES = [
  "perfil.md",
  "experiencia-rc.md",
  "experiencia-w4.md",
  "ia-aplicada.md",
  "competencias.md",
  "formacao.md",
  "projetos.md",
] as const;

export function knowledgePath(lang: Lang, name: string): string {
  return lang === "pt" ? name : `en/${name}`;
}

export function buildPageModel(docs: KnowledgeDoc[], lang: Lang): PageModel {
  const byFile = new Map(docs.map((doc) => [doc.file, doc]));
  const take = (name: string) => {
    const doc = byFile.get(knowledgePath(lang, name));
    if (!doc) {
      throw new Error(`Missing knowledge file ${knowledgePath(lang, name)}`);
    }
    return doc;
  };

  const profile = take("perfil.md");
  const labels = copy(lang);
  const identity = section(profile, labels.identity);
  const contact = parseContact(bulletStarting(identity, labels.contact));

  return {
    lang,
    name: valueAfter(bulletStarting(identity, labels.name)).replace(/\.$/, ""),
    role: valueAfter(bulletStarting(identity, labels.role)),
    lede: paragraph(profile, labels.line),
    location: valueAfter(bulletStarting(identity, labels.location)),
    availability: section(profile, labels.availability).bullets.map(valueAfter),
    languages: section(profile, labels.languages).bullets,
    contact,
    stats: section(profile, labels.highlights).bullets.map(parseStat),
    jobs: [job(take("experiencia-rc.md"), lang), job(take("experiencia-w4.md"), lang)],
    aiLead: leadOf(take("ia-aplicada.md")),
    aiCards: cardsAfterIntro(take("ia-aplicada.md")),
    skillGroups: cardsAfterIntro(take("competencias.md")),
    projects: cardsAfterIntro(take("projetos.md")),
    education: cardsAfterIntro(take("formacao.md")),
  };
}

export function loadModelsFromRaw(files: { file: string; raw: string }[]): Record<Lang, PageModel> {
  const docs = files.map((file) => parseKnowledge(file.file, file.raw));
  return {
    pt: buildPageModel(docs, "pt"),
    en: buildPageModel(docs, "en"),
  };
}

export const KNOWLEDGE_FILES = FILES;

function copy(lang: Lang) {
  if (lang === "en") {
    return {
      identity: "Identity",
      name: "Name:",
      role: "Title:",
      location: "Location:",
      contact: "Contact:",
      availability: "Availability",
      languages: "Languages",
      line: "Line",
      highlights: "Highlights",
      period: "Period:",
      roleLine: "Role:",
      deliveries: "Deliveries",
    };
  }
  return {
    identity: "Identidade",
    name: "Nome:",
    role: "Título:",
    location: "Localização:",
    contact: "Contato:",
    availability: "Disponibilidade",
    languages: "Idiomas",
    line: "Frase",
    highlights: "Indicadores",
    period: "Período:",
    roleLine: "Cargo:",
    deliveries: "Entregas",
  };
}

function section(doc: KnowledgeDoc, heading: string): KnowledgeSection {
  const found = doc.sections.find((item) => item.heading === heading);
  if (!found) throw new Error(`Missing section "${heading}" in ${doc.file}`);
  return found;
}

function paragraph(doc: KnowledgeDoc, heading: string): string {
  const text = section(doc, heading).paragraphs.join(" ");
  if (!text) throw new Error(`Missing paragraph "${heading}" in ${doc.file}`);
  return text;
}

function bulletStarting(source: KnowledgeSection, prefix: string): string {
  const found = source.bullets.find((bullet) => bullet.startsWith(prefix));
  if (!found) {
    throw new Error(`Missing bullet "${prefix}" in ${source.heading}`);
  }
  return found;
}

function valueAfter(bullet: string): string {
  const separator = bullet.indexOf(":");
  if (separator === -1) return bullet;
  return bullet.slice(separator + 1).trim();
}

function parseContact(bullet: string): Contact {
  const parts = valueAfter(bullet)
    .split("·")
    .map((part) => part.trim());
  if (parts.length !== 4) {
    throw new Error(`Contact line must have email, phone, LinkedIn and GitHub`);
  }
  const [email, phone, linkedin, github] = parts;
  const digits = phone.replace(/\D/g, "");
  return {
    email,
    phone,
    phoneHref: `tel:+55${digits}`,
    linkedin: withScheme(linkedin),
    github: withScheme(github),
  };
}

function withScheme(value: string): string {
  if (value.startsWith("http://") || value.startsWith("https://")) return value;
  return `https://${value}`;
}

function parseStat(bullet: string): Stat {
  const match = /^\*\*(.+?)\*\*\s+—\s+(.+)$/.exec(bullet);
  if (!match) throw new Error(`Stat must use **figure** — caption: ${bullet}`);
  return { figure: match[1], caption: match[2] };
}

function job(doc: KnowledgeDoc, lang: Lang): Job {
  const labels = copy(lang);
  const intro = doc.sections[0];
  if (!intro) throw new Error(`Empty experience file ${doc.file}`);
  return {
    file: doc.file,
    org: intro.heading,
    period: valueAfter(bulletStarting(intro, labels.period)),
    role: valueAfter(bulletStarting(intro, labels.roleLine)),
    bullets: section(doc, labels.deliveries).bullets,
  };
}

function leadOf(doc: KnowledgeDoc): string[] {
  const intro = doc.sections[0];
  if (!intro) return [];
  return [...intro.paragraphs, ...intro.bullets];
}

function cardsAfterIntro(doc: KnowledgeDoc): Card[] {
  return doc.sections.slice(1).map((item) => ({
    title: item.heading,
    bullets: [...item.paragraphs, ...item.bullets],
  }));
}
