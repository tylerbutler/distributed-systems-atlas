/** The three ways the structure lessons keep copies in agreement. */
export type StructureFamily = "CRDT" | "DDS" | "OT";

/** What each family calls the rule that settles concurrent edits. */
export const ruleLabels = {
  CRDT: "Merge rule",
  DDS: "Decision rule",
  OT: "Transform rule",
} as const satisfies Record<StructureFamily, string>;
