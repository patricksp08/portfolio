import type { Lang } from "@/lib/knowledge";

export type UiCopy = {
  skip: string;
  primaryNav: string;
  numbers: string;
  talk: string;
  downloadCv: string;
  cvTodo: string;
  nav: {
    experience: string;
    ai: string;
    skills: string;
    projects: string;
    assistant: string;
    education: string;
    contact: string;
  };
  sections: {
    experience: string;
    ai: string;
    skills: string;
    projects: string;
    assistant: string;
    education: string;
    contact: string;
  };
  howBuilt: string;
  theme: string;
  languageLabel: string;
  assistantKicker: string;
  assistantNote: string;
  questionLabel: string;
  placeholder: string;
  send: string;
  sources: string;
  suggestions: string[];
  languagesHeading: string;
};

const pt: UiCopy = {
  skip: "Ir para o conteúdo",
  primaryNav: "Seções",
  numbers: "Números",
  talk: "Falar com o Patrick",
  downloadCv: "Baixar currículo",
  cvTodo: "TODO: [PREENCHER] public/cv/patrick-almeida-pt.pdf",
  nav: {
    experience: "Experiência",
    ai: "IA aplicada",
    skills: "Competências",
    projects: "Projetos",
    assistant: "Assistente",
    education: "Formação",
    contact: "Contato",
  },
  sections: {
    experience: "Experiência",
    ai: "IA aplicada",
    skills: "Competências",
    projects: "Projetos",
    assistant: "Pergunte sobre o Patrick",
    education: "Formação e idiomas",
    contact: "Contato",
  },
  howBuilt: "Como foi construído",
  theme: "Alternar tema",
  languageLabel: "Idioma",
  assistantKicker: "Assistente com RAG",
  assistantNote: "As respostas usam só a base do portfólio e mostram a fonte de cada trecho.",
  questionLabel: "Sua pergunta",
  placeholder: "Pergunte sobre a trajetória, a stack ou a IA aplicada",
  send: "Enviar",
  sources: "Fontes",
  suggestions: [
    "Qual a experiência dele com alto volume de dados?",
    "O que ele já fez com IA?",
    "Ele trabalha com Node.js?",
    "Como ele usa agentes e MCP?",
  ],
  languagesHeading: "Idiomas",
};

const en: UiCopy = {
  skip: "Skip to content",
  primaryNav: "Sections",
  numbers: "Numbers",
  talk: "Talk to Patrick",
  downloadCv: "Download résumé",
  cvTodo: "TODO: [PREENCHER] public/cv/patrick-almeida-en.pdf",
  nav: {
    experience: "Experience",
    ai: "Applied AI",
    skills: "Skills",
    projects: "Projects",
    assistant: "Assistant",
    education: "Education",
    contact: "Contact",
  },
  sections: {
    experience: "Experience",
    ai: "Applied AI",
    skills: "Skills",
    projects: "Projects",
    assistant: "Ask about Patrick",
    education: "Education and languages",
    contact: "Contact",
  },
  howBuilt: "How it was built",
  theme: "Toggle theme",
  languageLabel: "Language",
  assistantKicker: "RAG assistant",
  assistantNote:
    "Answers use only the portfolio knowledge base and cite the source of each passage.",
  questionLabel: "Your question",
  placeholder: "Ask about his background, stack, or applied AI",
  send: "Send",
  sources: "Sources",
  suggestions: [
    "What is his experience with high data volume?",
    "What has he done with AI?",
    "Does he work with Node.js?",
    "How does he use agents and MCP?",
  ],
  languagesHeading: "Languages",
};

export function ui(lang: Lang): UiCopy {
  return lang === "en" ? en : pt;
}
