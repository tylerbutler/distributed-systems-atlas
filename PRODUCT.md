# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Engineers studying distributed systems who can write software and understand
common data structures. Readers need no prior knowledge of causal ordering,
CRDT metadata, Gleam, or Watershed. Readers can browse structures by family or
open a sheet as a reference. Curated learning paths are not part of the current UI.

## Product Purpose

Distributed Systems Atlas is a standalone educational publication combining
illustrated essays with deterministic browser labs. Readers inspect replicas,
messages, clocks, causal metadata, and merge results to understand concurrency.
The structure lessons and seven reference labs teach how distributed systems
represent and preserve concurrency. Readers can predict a result, run the reference actions, and
inspect the state that explains it.

## Positioning

Readers compare what separate replicas have observed, then manipulate message
delivery and inspect the resulting trace. Article diagrams, lab records, and
inspectors use the same scenario and trace contract. This publication has its
own repository and editorial model; it is not Watershed product documentation
or marketing.

## Operating Context

Readers can study an article without JavaScript. Interactive labs run in the
browser and let readers perform local operations, control delivery, partition
or heal a connection, and revisit recorded frames. The atlas groups topics
under Mechanisms, Structures, Failure modes, and Systems.
Systems stays within the reference index as a visually distinct section for
behind-the-scenes Atlas implementation notes, rather than general lessons.

## Capabilities and Constraints

The publication contains the landing page, a structures index, six family
overviews, 21 structure lessons, a replication-model comparison, the reference
atlas, generated glossary and bibliography, and eight reference articles.
Seven reference articles include deterministic browser labs. The multiplayer
architecture article explains the two live counter labs without an embedded lab.
Unpublished topics retain planned labels without placeholder routes.

The site leads with familiar data structures: counters, sets, registers, maps,
and later structure families. Reference sheets cover Multi-value registers,
Observed-remove sets, Dots and causal context, Local history, Partial order,
Lamport clocks, and Vector clocks. Readers can use background and related-sheet
links without a prescribed sequence or trail-progress indicator.
Published sheet metadata and standalone structure lessons supply glossary
definitions. Sheet metadata also supplies bibliography entries; the build
rejects conflicting entries and broken internal references.

Each structure family has an overview page that compares the structures in
that family. Each implemented structure also has its own lesson page.

The structure catalogue lists Counters, Sets, Registers, Maps, Sequences,
and Coordination.
Alice, Bob, and Carol hike separate trails and record wildlife cameras
in their own field notebooks. Their story moves from a permanent record
of every camera observed, through an irreversible retirement, to a replacement
camera that needs a fresh identity. The lessons show each hiker's local members,
addition records, and removal evidence before records merge. No ranger
appears, because these CRDT updates need no sequencer. The page compares Watershed's GSet, TwoPSet,
and observed-remove set through that progression. Each structure has a
dedicated three-client lesson and focused demo. The observed-remove page also
links to the deeper deterministic lab.

The Registers overview continues the Eagle Creek story with one trail-status
field. LWWRegister selects one timestamped winner, MvRegister preserves
concurrent reports, and RegisterMap retains sequenced versions for
atomic or latest reads. Each structure has a dedicated three-client demo. The
MvRegister page also links to the deeper causal-context lab.

The Maps overview turns the ranger's field sheet into named shared records.
SharedMap uses server sequence numbers, LWWMap uses per-key timestamps, OR-map
preserves an unseen concurrent tally update, and SharedDirectory gives nested
folders stable identities. Each structure has a dedicated three-client demo
that runs through Watershed's public channel API.

The Sequences overview follows the ordered inspection route into SequenceCrdt,
TextCrdt, and RichTextOt. Stable item and grapheme identities explain why concurrent
inserts can both survive even when local indexes change.
The SequenceCrdt lesson also composes native sequence IDs with ID-keyed map
fields: a concurrent field edit stays attached to the moved record. A labeled
stale-index toy edits the wrong record. The TextCrdt lesson runs identical
initial text and inserts through native CRDT and OT paths. Both converge
within their own model; they need not choose the same final word order.

Paired counter, register, and set experiments use matched inputs to show a
lost increment when storing whole totals in an LWW map, one selected register
report versus concurrent alternatives, irreversible removal versus fresh
re-add, and stale replay with retained removal evidence. Deliberate failure
models are labeled as toys; the real paths use the native kernels.

The Coordination overview covers Claims, FifoWorkQueue, TaskManager, and
PactMap. These structures do not merge several valid answers. They use the
sequencer, queue order, or connected roster to choose one owner, worker,
assignee, or accepted value.

JsonOt belongs to Maps and RichTextOt to Sequences; there is no separate
Transforms overview. Their lessons show
how concurrent document operations transform before application so edits to
different paths, text, and formatting can survive together.

Astro renders the content shell and useful initial lab state. Native custom
elements use deterministic TypeScript presentation models for the focused G-counter,
PN-counter, SharedCounter, GSet, TwoPSet, observed-remove set, LWWRegister,
MvRegister, RegisterMap, SharedMap, LWWMap, OR-map, and SharedDirectory
demos, as well as SequenceCrdt, TextCrdt, Claims,
FifoWorkQueue, TaskManager, PactMap, JsonOt, and RichTextOt. Reference
engines cover ordering, clocks, and Dots. Focused structure demos use at least
three clients. All these demos run real pinned Watershed kernels through the
site's Gleam toolkit and its stable `@atlas/toolkit` entry point.
Counters, sets, and maps use public Sluice transport. Registers and later
families use explicit authored queues around their public kernels. Application
code does not import private build paths.

Each primary guided example reaches its stated result in at most three user
actions from a fresh or reset demo with default settings. Waiting for delivery,
Reset itself, live-room setup, and optional exploration are not counted.
There is no global limit on sandbox controls across the three clients.
Secondary experiments and detailed evidence must not obscure the main lesson.

The G-counter lesson follows Alice, Bob, and Carol as they count birds on
separate hikes and leave cumulative counts at known trail checkpoints.
Each hiker keeps a notebook table with one maximum count per hiker and sums
those rows for the shared total. A worked example shows Carol receiving older
and newer notes in different orders without changing the final result.
Auto-deliver is on by default, so each note reaches the other hikers
immediately. Readers can turn it off to hold several notes, then turn it back on
to share them. The demo animates notes between hikers and checkpoints at a
reader-controlled speed. Guided observations explain pairwise maximum and add
timed callouts and sulfur-colored marks to the local values and checkpoint.

The PN-counter lesson continues the same hike after the three friends agree on
10 birds. The lesson derives a PN-counter from two G-counters: the positive
counter records sightings, the negative counter records corrections, and the
visible value is `P - N`. Alice records 3 new sightings while Bob corrects 1
duplicate. Their local views briefly show 13, 9, and 10 before Sluice delivers
both notes and all three converge on 12. The article shows that the signed
updates can arrive in either order. Direct controls send each sighting or
correction through Sluice immediately. An explanation disclosure shows the two
G-counter component tables whose difference is the visible count. Each
structure has its own page and a quick-facts label for its family, replication
model, updates, merge rule, delivery behavior, best fit, and metadata cost.

The SharedCounter lesson replaces cumulative checkpoint notes with a ranger's
numbered log. Alice submits `+3` while Bob submits `-1`. The ranger sequencer
assigns consecutive sequence numbers and broadcasts each signed operation.
The lesson distinguishes repeated network delivery from once-only application:
a replica uses the stable sequence number to reject an operation it has
already applied. A static ledger shows `SN 1` for Alice's `+3` and `SN 2` for
Bob's `-1`. Carol misses `SN 1`, detects the gap when `SN 2` arrives, and asks
the ranger to replay the missing operation. The article also names snapshot
recovery as an alternative. The local demo delivers every broadcast. The separate live lab uses Durable
Objects to store signed operations and assign sequence numbers, with duplicate
protection and gap recovery. The live G-counter lab instead broadcasts native
cumulative state and merges optimistic updates. Direct controls remain active
while earlier notes are in transit.

The internal adapter registry selects Dots, ordering, MV-register, or OR-set
engines from scenario metadata. The lab runtime owns schedules, queues, partitions,
and trace history. The toolkit calls public Watershed kernels at Git commit
`4a8739323ee491f353fcaa8ccfb0488419c1cd43`; those kernels decide local updates
and merge results. The build produces the toolkit's JavaScript and TypeScript
declarations from Gleam source. No sibling checkout or Watershed npm artifact
is required.

Simulation state comes from immutable trace frames, not animation or DOM state.
Runtime errors identify the attempted action and engine while retaining the
last valid frame. Technical terms such as dots, causal context, replicas, and
partitions keep their established meanings.

Accounts, saved progress, badges, quizzes, comments, a CMS, and a public plugin
API are out of scope. The publication name is a working title; final naming
remains an open decision. Deployment uses the configured domain
`dsa.tylerbutler.com`; that configuration does not settle the publication name.

## Brand Commitments

The publication tells one original story: hikers on a trail keep their own
notebooks and exchange notes, and a ranger station numbers changes only where
a structure needs a sequencer. Separate notebooks, delayed notes, and partial
observations support the explanation without implying that a replica has
global knowledge.

The Frontendian is an editorial reference for long-form technical explanation,
not a source of fantasy imagery, characters, page compositions, or prose.
Watershed's hydrology imagery, survey-sheet identity, and field-atlas naming
do not belong to this publication.

### Story vocabulary

The structure lessons and the reference sheets tell one continuing story. Alice, Bob, and Carol are
hikers who keep their own notebooks and exchange notes. Each story term has
one technical meaning. Do not use a story term for a different meaning.

| Story term | Technical meaning |
|---|---|
| Hiker (Alice, Bob, Carol) | A replica: a client that keeps its own copy of the data. |
| Notebook | The local state of one hiker. |
| Note | A message that carries an update from one hiker to the others. |
| Trail | The network. Notes can arrive late, out of order, or more than once. |
| Checkpoint | A place on the trail where a hiker leaves notes for others to collect. |
| Relay | A delivery service in a demo. It carries notes. It does not assign sequence numbers. |
| Ranger station | The sequencer: the central service that numbers each change and broadcasts it. |
| Ranger | The person at the ranger station who assigns the numbers. |
| Ledger | The ranger's numbered record of changes. Only the ranger keeps a ledger; a hiker keeps a notebook. |
| Line | A named place in a notebook that holds one value: a register. A map is a page of named lines. |
| Row | One hiker's entry in a notebook table, such as their count. |

- Use "station" only for the ranger station. Do not use it for a hiker, a
  hiker's copy, or a relay.
- The ranger and the ranger station appear only with the sequencer: in
  lessons for structures that need one, or in a passage that compares a
  structure with a sequenced one. In other lessons, the hikers set their own
  goals; the ranger does not assign tasks or receive reports. When a
  structure works without a sequencer, say so: the absence of the ranger is
  part of the lesson.
- When a demo uses a relay that the structure does not need, say that the
  relay only carries notes.
- Use "checkpoint" only for a place on the trail. For a moment in the story,
  use "step".

In the reference sheets and labs, the hikers name who acts. Each hiker's
initial is their replica ID: "Alice (A)" on first mention and in lab panels,
and `A` in clocks, dots, event names, and lab controls. The sheets keep the
technical terms (replica, process, message, event, delivery) and do not
switch to "note": a sheet is where the story meets the theory. Each sheet
says once what the papers call a hiker.

## Evidence on Hand

- `src/content/sheets/`: eight published reference articles and their primary
  references, including seven lab articles and the multiplayer architecture note.
- `src/lib/lab/`: the reference engine, scenarios, trace contract, presentation,
  and their unit tests.
- `tests/`: browser checks for static content, focused structure-demo and lab
  behavior, accessibility, responsive layouts, generated reference links, and
  article/lab agreement. Catalogue-derived contracts compare static,
  hydrated, and reset values across all 21 lessons and measure guided actions.
- `toolkit/`: focused Gleam tests, facade tests, a generated-declaration check,
  and a Node package smoke test. The release procedure also builds from empty
  Gleam and pnpm caches against the locked Watershed commit.
- `README.md`: shipped routes, development commands, architectural boundaries,
  and links to the approved specification and implementation plans.

## Product Principles

- Teach data structures first, then introduce mechanisms through the concrete
  merge problems they solve.
- Keep partial knowledge explicit; never give a replica a global observer.
- Derive explanatory views from the same trace as the simulation.
- Explain costs and assumptions alongside convergence and conflict semantics.

## Accessibility & Inclusion

Lab operations must work by keyboard. State and trace changes need structured
text equivalents. Labels, shapes, line styles, and position supplement color.
Reduced motion preserves state changes and explanations, and readers can
pause automatic playback. Assistive text stays plain and literal. Core reading
content and the initial lab state remain available without client JavaScript.
Release checks cover focus retention after controls update or disappear,
error recovery without lost records, and identical state under both motion
preferences.
