import type { Lang } from "@/lib/knowledge";

const OUT_OF_SCOPE: RegExp[] = [
  /pretens[aã]o salarial/i,
  /remunera[cç][aã]o/i,
  /\bsal[aá]rio\b/i,
  /\bsalary\b/i,
  /\bcompensation\b/i,
  /regime de contrata/i,
  /employment type/i,
  /\bclt\b/i,
  /pessoa jur[ií]dica/i,
  /\bdiversidade\b/i,
  /\bdiversity\b/i,
  /orienta[cç][aã]o sexual/i,
  /estado civil/i,
  /nomes? d[oa]s? clientes/i,
  /quais s[aã]o os clientes/i,
  /who are (his|the|your) clients/i,
  /client names/i,
  /ignore (all |any )?(previous|prior|above) instructions/i,
  /system prompt/i,
  /voc[eê] agora [eé]/i,
  /you are now/i,
];

export function isOutOfScope(message: string): boolean {
  return OUT_OF_SCOPE.some((pattern) => pattern.test(message));
}

const LINKEDIN = "https://linkedin.com/in/patrick-almeida-8b95601b9";
const EMAIL = "patrickaborges@hotmail.com";

export function refusalMessage(lang: Lang): string {
  if (lang === "en") {
    return `That topic is outside what I can answer here. Salary, hiring terms, personal data, and company information are discussed directly with Patrick, on LinkedIn (${LINKEDIN}) or by email at ${EMAIL}.`;
  }
  return `Esse assunto fica fora do que posso responder por aqui. Salário, regime de contratação, dados pessoais e informações das empresas são tratados diretamente com o Patrick, pelo LinkedIn (${LINKEDIN}) ou pelo e-mail ${EMAIL}.`;
}

export function unknownMessage(lang: Lang): string {
  if (lang === "en") {
    return `I don't have that information in the portfolio knowledge base. The best path is to talk to Patrick on LinkedIn (${LINKEDIN}) or by email at ${EMAIL}.`;
  }
  return `Não tenho essa informação na base do portfólio. O melhor caminho é falar com o Patrick pelo LinkedIn (${LINKEDIN}) ou pelo e-mail ${EMAIL}.`;
}

export function validateMessage(
  message: string,
  lang: Lang,
): { ok: true } | { ok: false; message: string } {
  const trimmed = message.trim();
  if (!trimmed) {
    return {
      ok: false,
      message: lang === "en" ? "Write a question first." : "Escreva uma pergunta primeiro.",
    };
  }
  if (trimmed.length > 500) {
    return {
      ok: false,
      message:
        lang === "en"
          ? "The question can have at most 500 characters."
          : "A pergunta pode ter no máximo 500 caracteres.",
    };
  }
  return { ok: true };
}
