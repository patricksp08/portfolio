export function isPlaceholder(text: string): boolean {
  return text.includes("TODO: [PREENCHER]");
}

export function splitList(text: string): string[] {
  const items: string[] = [];
  let current = "";
  let depth = 0;

  for (const char of text) {
    if (char === "(") depth += 1;
    if (char === ")" && depth > 0) depth -= 1;
    if (char === "," && depth === 0) {
      const item = current.trim().replace(/\.$/, "");
      if (item) items.push(item);
      current = "";
      continue;
    }
    current += char;
  }

  const tail = current.trim().replace(/\.$/, "");
  if (tail) items.push(tail);
  return items;
}
