import type { StructureFamily } from "./rule-labels";

/** The Quick facts each lesson shows, and its family-page card reuses. */
export interface StructureFactsData {
  structure: string;
  family: StructureFamily;
  model: string;
  updates: string;
  merge: string;
  delivery: string;
  bestFor: string;
  cost: string;
}

/** Quick facts for the lessons rendered from remaining-structures data. */
export const remainingStructureFacts: Readonly<Record<string, StructureFactsData>> = {
  "claims": {
    structure: "Claims",
    family: "DDS",
    model: "Sequenced map of write-once entries",
    updates: "Claim an empty key once",
    merge: "The first accepted claim for each key wins permanently",
    delivery: "One sequencer-ordered operation stream",
    bestFor: "Permanent ownership, election, and one-time assignment",
    cost: "One accepted claimant per key plus pending claims",
  },
  "sequence-crdt": {
    structure: "SequenceCrdt",
    family: "CRDT",
    model: "Replicated sequence with stable item identities",
    updates: "Insert trail stops into an ordered route",
    merge: "Keep both concurrent inserts before the same trail stop",
    delivery: "The hikers can exchange insertion notes later",
    bestFor: "Routes and ordered lists edited on separate copies",
    cost: "An ID and an ordering reference for each trail stop",
  },
  "text-crdt": {
    structure: "TextCrdt",
    family: "CRDT",
    model: "SequenceCrdt of Unicode graphemes",
    updates: "Insert, delete, replace, or append grapheme ranges",
    merge: "Merge identity-based sequence deltas, not raw character offsets",
    delivery: "Merges in any delivery order; the ranger station only confirms each edit",
    bestFor: "Collaborative plain-text fields and editors",
    cost: "Sequence metadata and stable identity for each grapheme",
  },
  "fifo-work-queue": {
    structure: "FifoWorkQueue",
    family: "DDS",
    model: "Sequenced first-in, first-out queue with held jobs",
    updates: "Add, take next, complete, or release",
    merge: "The sequencer applies one accepted operation order",
    delivery: "Clients wait for a numbered result",
    bestFor: "Dispatching independent jobs to competing workers",
    cost: "Queued jobs, held jobs, and sequenced operations",
  },
  "task-manager": {
    structure: "TaskManager",
    family: "DDS",
    model: "Sequenced first-come volunteer line for each named task",
    updates: "Volunteer, leave, complete, or disconnect",
    merge: "The first volunteer in line is assigned; the rest wait in order",
    delivery: "A sequencer orders requests; a disconnect removes that client from every line",
    bestFor: "Long-lived duties that need automatic failover",
    cost: "One ordered volunteer line per active task",
  },
  "pact-map": {
    structure: "PactMap",
    family: "DDS",
    model: "Map entries with accepted and pending values",
    updates: "Propose, sign off, or leave the roster",
    merge: "A proposal takes effect when its signer list is empty",
    delivery: "The sequencer orders proposals, signoffs, and roster leaves",
    bestFor: "Configuration changes that need unanimous connected-client agreement",
    cost: "Accepted value, pending value, and signer list per key",
  },
  "rich-text-ot": {
    structure: "RichTextOt",
    family: "OT",
    model: "OT over formatted text with retain, insert, and delete steps",
    updates: "Insert, delete, or format text; insert embedded content",
    merge: "Transform each edit against concurrent numbered edits",
    delivery: "A sequencer numbers each edit; each edit records the last number its author saw",
    bestFor: "Collaborative documents with formatting and embeds",
    cost: "Recent edit history and one edit in flight per client",
  },
  "json-ot": {
    structure: "JsonOt",
    family: "OT",
    model: "One JSON tree with object, array, number, and subtype operations",
    updates: "Insert, delete, replace, move, add, or edit at a JSON path",
    merge: "Transform each operation against concurrent sequenced work",
    delivery: "A sequencer numbers each operation; each operation records the last number its author saw",
    bestFor: "Collaborative structured documents with nested objects and ordered arrays",
    cost: "Recent operation log, transform rules, and one in-flight operation per client",
  },
};
