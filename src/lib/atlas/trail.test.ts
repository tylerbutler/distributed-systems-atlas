import { describe, expect, test } from "vitest";
import type { SheetMeta } from "./graph";
import { buildAtlasEntries, firstTrail } from "./trail";

const sheet = (
  id: string,
  status: SheetMeta["status"] = "published",
  complexity: SheetMeta["complexity"] = "intermediate",
  outline = false,
): SheetMeta => ({
  id,
  title: id,
  summary: "",
  territory: "mechanisms",
  status,
  complexity,
  outline,
  requires: [],
  introduces: [],
  related: [],
  scenarios: [],
  terms: [],
  references: [],
});

describe("reference catalogue", () => {
  test("does not synthesize unauthored learning-path entries", () => {
    const entries = [sheet("dots-and-causal-context")];
    expect(buildAtlasEntries(entries)).toEqual(entries);
  });

  test("sorts topics by title without mutating content order", () => {
    const entries = [sheet("vector-clocks"), sheet("local-history", "planned")];
    expect(buildAtlasEntries(entries)).toEqual([entries[1], entries[0]]);
    expect(entries.map(({ id }) => id)).toEqual(["vector-clocks", "local-history"]);
  });

  test("lists simpler topics before harder ones, then by title", () => {
    const entries = [
      sheet("dots-and-causal-context", "published", "advanced"),
      sheet("vector-clocks", "published", "advanced"),
      sheet("partial-order", "published", "intermediate"),
      sheet("local-history", "published", "introductory"),
    ];
    expect(buildAtlasEntries(entries).map(({ id }) => id)).toEqual([
      "local-history", "partial-order", "dots-and-causal-context", "vector-clocks",
    ]);
  });

  test("lists outline pages after written ones", () => {
    const entries = [
      sheet("network-partitions", "published", "introductory", true),
      sheet("vector-clocks", "published", "advanced"),
    ];
    expect(buildAtlasEntries(entries).map(({ id }) => id)).toEqual([
      "vector-clocks", "network-partitions",
    ]);
  });

  test("uses the seven content entries without synthesized replacements when complete", () => {
    const entries = firstTrail.map(({ id }) => sheet(id));
    const atlasEntries = buildAtlasEntries(entries);

    expect(atlasEntries).toHaveLength(firstTrail.length);
    expect(atlasEntries.every((entry) => entries.some((sheet) => sheet === entry))).toBe(true);
  });
});
