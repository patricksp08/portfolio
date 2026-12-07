export const REPOSITORY_URL = "https://github.com/patricksp08/portfolio";

export const ARCHITECTURE_DOC_URL = `${REPOSITORY_URL}/blob/main/docs/architecture.md`;

export function siteUrl(): string {
  return process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
}
