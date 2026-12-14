export type RemainingFamily = "maps" | "sequences" | "coordination";
export type RemainingStructureId =
  | "sequence-crdt"
  | "text-crdt"
  | "claims"
  | "fifo-work-queue"
  | "task-manager"
  | "pact-map"
  | "json-ot"
  | "rich-text-ot";

export type RemainingStructure = {
  id: RemainingStructureId;
  glossaryId: string;
  family: RemainingFamily;
  kind: "CRDT" | "DDS" | "OT";
  name: string;
  module: string;
  tagline: string;
  rule: string;
  story: string;
  storyTitle?: string;
  localVisibility?: string;
  raceLabel: string;
  recordLabel: string;
  messageLabel: string;
  sources: Array<{ name: string; path: string }>;
  operations: string[];
  initial: string[];
  initialRecord: Record<"A" | "B" | "C", string>;
  local: Record<"A" | "B" | "C", string>;
  evidence: Record<"A" | "B" | "C", string>;
  result: string;
  resultTitle: string;
  limit?: { title: string; paragraphs: string[] };
  next?: { name: string; href: string; text: string; lead?: string };
};

export const sequenceStopMarks = { Falls: "A:4", Marsh: "B:4" } as const;

export const remainingStructures: RemainingStructure[] = [
  {
    id: "sequence-crdt",
    glossaryId: "sequencecrdt",
    family: "sequences",
    kind: "CRDT",
    name: "SequenceCrdt",
    module: "sequence_kernel",
    tagline: "Alice and Bob add trail stops to the same route without losing either one.",
    rule: "Give each trail stop its own ID, so adding or moving other stops does not change which one a note means.",
    story: "Alice and Bob revise their inspection route, an ordered list of trail stops, before either receives the other's edit.",
    storyTitle: "Two hikers edit the route",
    raceLabel: "Race the route insertions",
    recordLabel: "Trail stop list",
    messageLabel: "Insertion note",
    sources: [{ name: "sequence_kernel", path: "sequence_kernel.gleam" }],
    operations: [
      "sequence_kernel.p2p_insert",
      "sequence_kernel.apply_remote",
      "sequence_kernel.values",
    ],
    initial: ["Bridge", "Weir", "North gate"],
    initialRecord: {
      A: "Bridge · Weir · North gate",
      B: "Bridge · Weir · North gate",
      C: "Bridge · Weir · North gate",
    },
    local: { A: "Insert Falls before Weir", B: "Insert Marsh before Weir", C: "Observe the route" },
    evidence: {
      A: "Trail stop ID",
      B: "Trail stop ID",
      C: "No note in this race",
    },
    result: "Both new trail stops target the gap before Weir. Falls has ID A:4, and Marsh has ID B:4. Every notebook compares those IDs the same way, placing Falls before Marsh.",
    resultTitle: "Every notebook keeps both stops",
    limit: {
      title: "Concurrent stops follow ID order",
      paragraphs: [
        "When Alice and Bob insert into the same gap, every notebook agrees on the order, but the order comes from the IDs, not from what the hikers meant: Falls comes first only because A sorts before B. Every stop also carries its ID and an ordering reference.",
      ],
    },
    next: {
      name: "TextCrdt",
      href: "/structures/text-crdt/",
      text: "applies the same idea to every character in a field note.",
    },
  },
  {
    id: "text-crdt",
    glossaryId: "textcrdt",
    family: "sequences",
    kind: "CRDT",
    name: "TextCrdt",
    module: "text_kernel",
    tagline: "Alice, Bob, and Carol can type in one field note without losing concurrent edits.",
    rule: "Give each character its own ID, as SequenceCrdt does for trail stops, so an edit names the characters around it instead of a position that may have moved.",
    story: "Alice and Bob revise the same sentence while Carol reads an older copy of the field note.",
    storyTitle: "Three hikers edit one field note",
    raceLabel: "Crowd an insert before “weir”",
    recordLabel: "Field-note page",
    messageLabel: "Text-edit note",
    sources: [{ name: "text_kernel", path: "text_kernel.gleam" }],
    operations: [
      "text_kernel.insert",
      "text_kernel.delete_range",
      "text_kernel.replace_range",
      "text_kernel.ack_local",
      "text_kernel.apply_remote",
      "text_kernel.value",
    ],
    initial: ["The weir is clear."],
    initialRecord: {
      A: "The weir is clear.",
      B: "The weir is clear.",
      C: "The weir is clear.",
    },
    local: { A: "Insert still", B: "Insert calm", C: "Observe the note" },
    evidence: {
      A: "still ID A:1 · before weir",
      B: "calm ID B:1 · before weir",
      C: "No note in this race",
    },
    result: "Alice and Bob target the same place before “weir.” Both words remain after delivery because TextCrdt identifies the nearby symbols instead of relying on one changing character offset.",
    resultTitle: "Every notebook keeps both words",
    limit: {
      title: "Every character carries an ID",
      paragraphs: [
        "Each grapheme keeps its own ID and ordering reference, so a long document carries far more metadata than its visible text. TextCrdt also edits plain text only.",
      ],
    },
    next: {
      name: "RichTextOt",
      href: "/structures/rich-text-ot/",
      text: "adds formatting and embedded content, and returns to OT.",
    },
  },
  {
    id: "claims",
    glossaryId: "claims",
    family: "coordination",
    kind: "DDS",
    name: "Claims",
    module: "claims_kernel",
    tagline: "Choose one permanent claimant for a named responsibility.",
    rule: "The sequencer numbers claim requests. The first accepted claim fills that key permanently; later claims cannot replace or remove it.",
    story: "Alice, Bob, and Carol all volunteer to hold the only gate key.",
    storyTitle: "Three hikers want one gate key",
    raceLabel: "Race the gate-key claims",
    recordLabel: "Claims state",
    messageLabel: "Pending request",
    sources: [{ name: "claims_kernel", path: "claims_kernel.gleam" }],
    operations: [
      "claims_kernel.claim_once",
      "claims_kernel.ack_local",
      "claims_kernel.apply_remote",
      "claims_kernel.get",
    ],
    initial: ["gate-key: unclaimed"],
    initialRecord: {
      A: "gate-key: unclaimed",
      B: "gate-key: unclaimed",
      C: "gate-key: unclaimed",
    },
    local: { A: "Claim gate-key", B: "Claim gate-key", C: "Claim gate-key" },
    evidence: {
      A: "Alice's claim · awaits a number",
      B: "Bob's claim · awaits a number",
      C: "Carol's claim · awaits a number",
    },
    result: "The sequencer accepts Alice's claim first. Every replica records Alice as the permanent owner, and later claims for gate-key are rejected.",
    resultTitle: "The first numbered claim owns the key",
    limit: {
      title: "A claim can never be released",
      paragraphs: [
        "Claims has no release, delete, or reset. If Alice loses the gate key or leaves the trail, the key still names her; the application must start a new key. Like every sequenced structure, Claims also needs the ranger station to decide.",
      ],
    },
    next: {
      name: "FifoWorkQueue",
      href: "/structures/fifo-work-queue/",
      text: "hands out work one job at a time, and a worker can give a job back.",
    },
  },
  {
    id: "fifo-work-queue",
    glossaryId: "fifoworkqueue",
    family: "coordination",
    kind: "DDS",
    name: "FifoWorkQueue",
    module: "ordered_collection_kernel",
    tagline: "Dispatch trail jobs in the order they entered the queue.",
    rule: "A worker takes the oldest queued job. A release returns held work to the queue tail.",
    story: "Unlike a claim, a job can change hands. Every notebook holds the same queue of three jobs in arrival order: inspect the bridge, clear a fallen branch, and restock the first-aid cache. Alice, Bob, and Carol take work from it.",
    storyTitle: "Three hikers share one job list",
    localVisibility: "A take, completion, or release does not change the shared board until the ranger numbers it, so no hiker sees a job as theirs before it is.",
    raceLabel: "Run release-to-tail example",
    recordLabel: "Work queue card",
    messageLabel: "Request note",
    sources: [{
      name: "ordered_collection_kernel",
      path: "ordered_collection_kernel.gleam",
    }],
    operations: [
      "ordered_collection_kernel.add",
      "ordered_collection_kernel.acquire",
      "ordered_collection_kernel.complete",
      "ordered_collection_kernel.release",
      "ordered_collection_kernel.ack_local",
      "ordered_collection_kernel.apply_remote",
      "ordered_collection_kernel.summary_jobs",
    ],
    initial: ["Queue: inspect bridge", "Queue: clear fallen branch", "Queue: restock first-aid cache"],
    initialRecord: {
      A: "3 jobs queued",
      B: "3 jobs queued",
      C: "3 jobs queued",
    },
    local: { A: "Take next job", B: "Take next job", C: "Take next job" },
    evidence: {
      A: "Alice's request · awaits a number",
      B: "Bob's request · awaits a number",
      C: "Carol's request · awaits a number",
    },
    result: "Alice gets the oldest job, and Bob gets the next one. When Alice releases the bridge inspection, it returns behind the first-aid job. Carol therefore gets the first-aid job next. Bob's completed branch job leaves the queue; the demo records it in a separate session history.",
    resultTitle: "A released job waits behind the others",
    limit: {
      title: "A job can run twice",
      paragraphs: [
        "The queue gives each job one active holder, but it does not guarantee exactly-once execution. A worker can perform part of a job and fail before completion is accepted. The returned job can then run again, so job handlers should tolerate retries. Like every sequenced structure, the queue also needs the ranger station.",
      ],
    },
    next: {
      name: "TaskManager",
      href: "/structures/task-manager/",
      text: "keeps one hiker on a duty and lines up the others as replacements.",
    },
  },
  {
    id: "task-manager",
    glossaryId: "taskmanager",
    family: "coordination",
    kind: "DDS",
    name: "TaskManager",
    module: "task_manager_kernel",
    tagline: "Assign one active worker and keep ordered replacements ready.",
    rule: "The first connected volunteer owns the task. Leaving or disconnecting promotes the next volunteer.",
    story: "Someone must staff the dispatch desk throughout the storm. Claims would make one hiker its permanent owner; here, the next volunteer takes over if the first leaves. Alice, Bob, and Carol volunteer in order.",
    storyTitle: "Three hikers volunteer for one duty",
    localVisibility: "Each hiker remembers their own pending request so they do not send it twice. Who works the desk, and who waits where, stays unconfirmed until the ranger numbers the request.",
    raceLabel: "Run promotion example",
    recordLabel: "Volunteer line",
    messageLabel: "Volunteer note",
    sources: [{ name: "task_manager_kernel", path: "task_manager_kernel.gleam" }],
    operations: [
      "task_manager_kernel.volunteer",
      "task_manager_kernel.abandon",
      "task_manager_kernel.complete",
      "task_manager_kernel.remove_client",
      "task_manager_kernel.ack_local",
      "task_manager_kernel.apply_remote",
      "task_manager_kernel.summary_queues",
    ],
    initial: ["dispatcher: unassigned"],
    initialRecord: {
      A: "dispatcher: unassigned",
      B: "dispatcher: unassigned",
      C: "dispatcher: unassigned",
    },
    local: { A: "Volunteer", B: "Volunteer", C: "Volunteer" },
    evidence: {
      A: "volunteer Alice · place in line pending",
      B: "volunteer Bob · place in line pending",
      C: "volunteer Carol · place in line pending",
    },
    result: "Alice is assigned first, with Bob and Carol waiting in order. When Alice disconnects, Bob is promoted without a new election. When Bob completes the task, TaskManager clears the whole volunteer line instead of promoting Carol.",
    resultTitle: "The next volunteer takes over",
    limit: {
      title: "Failover moves the duty, not the work",
      paragraphs: [
        "TaskManager coordinates responsibility, not the work itself. When Bob takes over, the application still decides how to resume what Alice left half done. Completing the task also clears the whole line, and every change needs the ranger station.",
      ],
    },
    next: {
      name: "PactMap",
      href: "/structures/pact-map/",
      text: "changes a shared plan only when every connected hiker agrees.",
    },
  },
  {
    id: "pact-map",
    glossaryId: "pactmap",
    family: "coordination",
    kind: "DDS",
    name: "PactMap",
    module: "pact_map_kernel",
    tagline: "Keep the current plan until everyone connected at the proposal approves the replacement or leaves.",
    rule: "A numbered proposal copies the connected roster into its signer list. The replacement becomes readable after every hiker on that list signs off or leaves.",
    story: "TaskManager let the ranger pick one hiker. Here, every hiker must agree. The accepted plan sends hikers out by the north gate. Alice proposes ridge-pass instead, and every notebook keeps north-gate until each hiker who was connected when the proposal arrived has signed off or left.",
    storyTitle: "Three hikers agree on one plan",
    localVisibility: "A proposal does not replace the accepted plan. Once the ranger numbers it and fixes the signer list, each hiker can send one signoff. The plan changes only when the signer list is empty.",
    raceLabel: "Run roster-change example",
    recordLabel: "Closure agreement",
    messageLabel: "Agreement note",
    sources: [{ name: "pact_map_kernel", path: "pact_map_kernel.gleam" }],
    operations: [
      "pact_map_kernel.set",
      "pact_map_kernel.apply_set",
      "pact_map_kernel.apply_accept",
      "pact_map_kernel.remove_member",
      "pact_map_kernel.pending",
      "pact_map_kernel.get",
    ],
    initial: ["accepted: north-gate"],
    initialRecord: {
      A: "accepted: north-gate",
      B: "accepted: north-gate",
      C: "accepted: north-gate",
    },
    local: { A: "Propose ridge-pass", B: "Sign off", C: "Sign off" },
    evidence: {
      A: "ridge-pass proposal · needs A, B, C",
      B: "Bob signs off",
      C: "Carol signs off",
    },
    result: "North-gate remains readable while ridge-pass is pending. Alice and Bob sign off. When Carol leaves the roster, the signer list is empty, so ridge-pass becomes the accepted plan.",
    resultTitle: "The plan changes when the last signer clears",
    limit: {
      title: "Agreement covers only who was connected",
      paragraphs: [
        "PactMap gives unanimity among the hikers connected when the proposal was numbered. It does not wait for hikers who join later, and a hiker who leaves cannot block the change forever. Each key can hold only one pending proposal, and every step needs the ranger station.",
      ],
    },
    next: {
      name: "SequenceCrdt",
      href: "/structures/sequence-crdt/",
      text: "returns to editing: Alice and Bob reorder their inspection route without the ranger station.",
    },
  },
  {
    id: "json-ot",
    glossaryId: "jsonot",
    family: "maps",
    kind: "OT",
    name: "JsonOt",
    module: "json_ot_kernel",
    tagline: "Keep concurrent changes to nested JSON paths and array positions.",
    rule: "Transform each operation past concurrent sequenced operations before applying it to the current document.",
    story: "Each notebook holds the same incident report: a site name, a nested gauge reading, and an ordered crew list. Alice and Bob both add a crew member at the front while Carol raises the gauge stage.",
    storyTitle: "Three hikers edit one incident report",
    localVisibility: "Alice immediately sees Cy at crew position 0, Bob sees Dot at the same position, and Carol sees the higher gauge stage. Each edit stays pending until the sequencer numbers it. Incoming operations are transformed against the concurrent work that their author had not seen.",
    raceLabel: "Race the document edits",
    recordLabel: "Incident report",
    messageLabel: "JSON operation",
    sources: [
      { name: "json_ot_kernel", path: "json_ot_kernel.gleam" },
      { name: "json_ot", path: "json_ot.gleam" },
    ],
    operations: [
      "json_ot.object_insert",
      "json_ot_kernel.submit",
      "json_ot_kernel.ack_local",
      "json_ot_kernel.apply_remote",
      "json_ot_kernel.view",
    ],
    initial: ['{"crew":["Ada","Ben"],"gauge":{"stage":24,"trend":"steady"},"site":"Mill Race"}'],
    initialRecord: {
      A: '{"crew":["Ada","Ben"],"gauge":{"stage":24,"trend":"steady"},"site":"Mill Race"}',
      B: '{"crew":["Ada","Ben"],"gauge":{"stage":24,"trend":"steady"},"site":"Mill Race"}',
      C: '{"crew":["Ada","Ben"],"gauge":{"stage":24,"trend":"steady"},"site":"Mill Race"}',
    },
    local: { A: "Insert Cy at crew[0]", B: "Insert Dot at crew[0]", C: "Add 1 to gauge.stage" },
    evidence: {
      A: 'list insert · path /crew/0 · "Cy"',
      B: 'list insert · path /crew/0 · "Dot"',
      C: "number add · path /gauge/stage · +1",
    },
    result: "All three reports contain Cy and Dot in one deterministic crew order, and the nested gauge stage is 25. Bob's insertion path shifts when it is transformed past Alice's earlier sequenced insertion.",
    resultTitle: "Bob's insert shifts past Alice's",
    limit: {
      title: "Every pair of edits needs a transform",
      paragraphs: [
        "JsonOt needs the ranger station to order operations, and it needs a correct transform rule for every pair of operation types: insert against insert, move against delete, and so on. Each new operation type adds rules to get right.",
      ],
    },
    next: {
      name: "Claims",
      href: "/structures/claims/",
      text: "opens the coordination family: decisions that cannot merge, such as who holds the only gate key.",
    },
  },
  {
    id: "rich-text-ot",
    glossaryId: "richtextot",
    family: "sequences",
    kind: "OT",
    name: "RichTextOt",
    module: "rich_text_kernel",
    tagline: "Keep Alice's bold heading and Bob's new symbol in the same report.",
    rule: "OT for formatted text: each edit keeps, inserts, or deletes characters and can attach formatting, and each copy rewrites concurrent edits against the numbered history.",
    story: "Alice bolds the report heading while Bob appends the current trail symbol.",
    storyTitle: "Two hikers edit one report heading",
    localVisibility: "Alice sees the bold heading as soon as she edits it, and Bob sees his ▲. Each edit stays pending until the ranger's numbered reply confirms it.",
    raceLabel: "Race formatting and insertion",
    recordLabel: "Report page",
    messageLabel: "Edit note",
    sources: [
      { name: "rich_text_kernel", path: "rich_text_kernel.gleam" },
      { name: "rich_text", path: "rich_text.gleam" },
    ],
    operations: [
      "rich_text.delta_retain",
      "rich_text.delta_insert_text",
      "rich_text_kernel.submit",
      "rich_text_kernel.ack_local",
      "rich_text_kernel.apply_remote",
      "rich_text_kernel.view",
    ],
    initial: ["Eagle Creek"],
    initialRecord: { A: "Eagle Creek", B: "Eagle Creek", C: "Eagle Creek" },
    local: { A: "Bold Eagle", B: "Append marker", C: "Observe the report" },
    evidence: {
      A: "bold the first 5 characters",
      B: "add ▲ after the first 11 characters",
      C: "No note in this race",
    },
    result: "Every copy shows Eagle in bold and a plain ▲ at the end. Whichever edit the ranger numbers second, each copy rewrites it against the first. Bold leaves the text the same length, so ▲ still lands after 11 characters.",
    resultTitle: "The bold heading keeps Bob's symbol",
    limit: {
      title: "Formatting adds transform rules",
      paragraphs: [
        "Like JsonOt, RichTextOt needs the ranger station to order edits and a correct transform rule for every pair of edit types. Formatting adds rules beyond shifting positions, and an editor may want different answers than the kernel's, such as bolding text typed inside a bold word.",
      ],
    },
    next: {
      lead: "To compare every structure you have met, read",
      name: "CRDT, DDS, and OT",
      href: "/structures/models/",
      text: "which sets the three ways shared data can agree side by side.",
    },
  },
];

export const remainingFamilies: Record<RemainingFamily, {
  name: string;
  tagline: string;
  intro: string;
}> = {
  maps: {
    name: "Maps",
    tagline: "Store named values and decide what happens when people change the same one.",
    intro: "Maps organize values by name. Some choose one value for each key; JsonOt instead transforms concurrent edits to different paths in one JSON document.",
  },
  sequences: {
    name: "Sequences",
    tagline: "Keep lists and text in order while several people edit them.",
    intro: "The hikers now edit things in order: the stops on their inspection route and the text of their reports. Positions shift: if Bob inserts a stop first, \"position 2\" in Alice's edit no longer means the same place. SequenceCrdt gives each item its own ID, so an insert names its neighbors instead of a position. TextCrdt does the same for each character of a note; neither merge depends on the ranger station. RichTextOt does: the station numbers each edit, and each hiker's client rewrites incoming edits so text and formatting both survive.",
  },
  coordination: {
    name: "Coordination",
    tagline: "Let one central service pick the owner, worker, assignee, or accepted value.",
    intro: "Some decisions cannot merge. Two hikers cannot both hold the only gate key, and one job cannot go to two workers. Every structure in this family therefore needs the ranger station: it numbers each request, and every hiker applies the requests in that order. Each structure then uses the order for a different rule: the first claim wins, the oldest job goes first, the next volunteer takes over, or everyone approves a change.",
  },
};

export function structuresForFamily(family: RemainingFamily): RemainingStructure[] {
  return remainingStructures.filter((structure) => structure.family === family);
}

export function structureById(id: string): RemainingStructure | undefined {
  return remainingStructures.find((structure) => structure.id === id);
}
