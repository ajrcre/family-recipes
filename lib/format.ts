import type { IngredientSection } from "./types";

// Ingredients textarea format: one ingredient per line,
// section headers start with "## " (e.g. "## לרוטב").
export function ingredientsToText(sections: IngredientSection[]): string {
  return sections
    .map((s) => [`## ${s.section}`, ...s.items].join("\n"))
    .join("\n\n");
}

export function textToIngredients(text: string): IngredientSection[] {
  const sections: IngredientSection[] = [];
  let current: IngredientSection = { section: "מצרכים", items: [] };
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith("##")) {
      if (current.items.length > 0 || sections.length === 0) {
        if (current.items.length > 0) sections.push(current);
      }
      current = { section: line.replace(/^#+\s*/, "") || "מצרכים", items: [] };
    } else {
      current.items.push(line);
    }
  }
  if (current.items.length > 0) sections.push(current);
  return sections.length > 0 ? sections : [{ section: "מצרכים", items: [] }];
}

export function linesToText(lines: string[]): string {
  return lines.join("\n");
}

export function textToLines(text: string): string[] {
  return text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
}
