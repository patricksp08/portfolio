import fs from "node:fs";
import path from "node:path";

export function readKnowledgeFiles(): { file: string; raw: string }[] {
  const root = path.join(process.cwd(), "content", "knowledge");
  const files: { file: string; raw: string }[] = [];

  const walk = (dir: string, prefix: string) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const relative = prefix ? `${prefix}/${entry.name}` : entry.name;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full, relative);
      else if (entry.name.endsWith(".md")) {
        files.push({
          file: relative.replaceAll("\\", "/"),
          raw: fs.readFileSync(full, "utf8"),
        });
      }
    }
  };

  walk(root, "");
  return files.sort((a, b) => a.file.localeCompare(b.file));
}
