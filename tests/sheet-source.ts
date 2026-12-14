import { readFileSync } from "node:fs";

/** The `##` headings of a reference sheet's source, in order, split at its lab. */
export function sheetHeadings(id: string): { all: string[]; beforeLab?: string; afterLab?: string } {
  const source = readFileSync(new URL(`../src/content/sheets/${id}.mdx`, import.meta.url), "utf8");
  const [opening, rest = ""] = source.split(/^<CausalLab /m);
  const headings = (text: string) => [...text.matchAll(/^## (.+)$/gm)].map((match) => match[1]);
  return { all: [...headings(opening), ...headings(rest)], beforeLab: headings(opening).at(-1), afterLab: headings(rest)[0] };
}

/** The lesson slugs a reference sheet lists in its `structureLessons` frontmatter. */
export function sheetStructureLessons(id: string): string[] {
  const source = readFileSync(new URL(`../src/content/sheets/${id}.mdx`, import.meta.url), "utf8");
  const list = source.match(/^structureLessons: \[(.*)\]$/m)?.[1] ?? "";
  return list.split(",").map((slug) => slug.trim()).filter(Boolean);
}
