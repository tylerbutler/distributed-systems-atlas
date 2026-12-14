import { readFileSync, readdirSync } from "node:fs";

/** The `##` headings of a reference sheet's source, in order, split at its lab. */
export function sheetHeadings(id: string): { all: string[]; beforeLab?: string; afterLab?: string } {
  const source = readFileSync(new URL(`../src/content/sheets/${id}.mdx`, import.meta.url), "utf8");
  const [opening, rest = ""] = source.split(/^<CausalLab /m);
  // MDX renders straight apostrophes as typographic ones.
  const headings = (text: string) => [...text.matchAll(/^## (.+)$/gm)].map((match) => match[1].replaceAll("'", "’"));
  return { all: [...headings(opening), ...headings(rest)], beforeLab: headings(opening).at(-1), afterLab: headings(rest)[0] };
}

/** The lesson slugs a reference sheet lists in its `structureLessons` frontmatter. */
export function sheetStructureLessons(id: string): string[] {
  const source = readFileSync(new URL(`../src/content/sheets/${id}.mdx`, import.meta.url), "utf8");
  const list = source.match(/^structureLessons: \[(.*)\]$/m)?.[1] ?? "";
  return list.split(",").map((slug) => slug.trim()).filter(Boolean);
}

/** The published reference sheets and their atlas territories, read from source. */
export function publishedSheets(): { id: string; territory: string }[] {
  const directory = new URL("../src/content/sheets/", import.meta.url);
  return readdirSync(directory)
    .filter((file) => file.endsWith(".mdx"))
    .map((file) => ({ id: file.replace(/\.mdx$/, ""), source: readFileSync(new URL(file, directory), "utf8") }))
    .filter(({ source }) => /^status: published$/m.test(source))
    .map(({ id, source }) => ({ id, territory: source.match(/^territory: (\w+)$/m)?.[1] ?? "" }));
}
