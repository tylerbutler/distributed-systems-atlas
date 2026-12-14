# Content review tasks (2026-12-13)

Tracks fixes from the consistency, clarity, and organization review, with a
focus on Advanced- and Expert-rated lessons and reference sheets. Check off
each task when its commit lands on `main`.

## 1. Contradictions

- [x] 1.1 TextCrdt sequencer role: align the Sequences table, the models
      page, and the lesson's quick facts.
- [x] 1.2 Dot allocation: make the dot definition fit all three allocation
      schemes; call the Dots sheet a sheet, not a lesson.
- [x] 1.3 SequenceCrdt positions: use one index base in prose, lab, and
      move comparison.
- [x] 1.4 OR-map: say that removal decides listing, not the tally (why 8,
      not 3).
- [x] 1.5 SharedDirectory: state when a create joins an existing folder and
      when it makes a new identity.
  - [ ] Follow-up: the lab still cannot show a delayed note missing a reused
        folder; it needs notes inside folders in the toolkit demo.

## 2. Advanced lesson organization

- [x] 2.1 Reading order: Coordination before Sequences. JsonOt stays in Maps,
      so the family list and the story order still match.
- [x] 2.2 Later lessons: replace generic "Run the conflict" / "Read the
      result" headings with claim headings that fit each demo.
- [x] 2.3 Move the IDs-vs-transforms comparison from TextCrdt to RichTextOt.
- [x] 2.4 RichTextOt: add a mechanism section and an example that needs a
      transform.
- [x] 2.5 SequenceCrdt: place the move/edit comparison after the result.
- [x] 2.6 Related reference sheets: point advanced lessons at sheets that
      explain their mechanism.

## 3. Reference sheets

- [x] 3.1 Atlas index: order entries by complexity, not title.
- [x] 3.2 Dots sheet: require Vector clocks; shorten the repeated vector
      comparison.
- [x] 3.3 Dots sheet: rename confusing lab labels instead of explaining them.
- [ ] 3.4 Give the Dots sheet, OR-set sheet, and OR-set lesson distinct jobs;
      cut repeated material.
- [ ] 3.5 Paired lesson/sheet naming and complexity: explain or align.
- [x] 3.6 Label placeholder sheets as outlines in the atlas.

## 4. Consistency sweep

- [ ] 4.1 Quick facts: rename the "Merge rule" row for DDS and OT lessons.
- [ ] 4.2 Labs: use one label for the rule panel per model.
- [ ] 4.3 Terminology: "sequencer" or "ranger station", not "server".
- [ ] 4.4 Family pages: one card layout and one comparison-table column name.
- [ ] 4.5 Small copy fixes: TaskManager line/queue, PactMap lab title and
      limit, "Add 1 crates", JsonOt path notation, trailing periods.
- [ ] 4.6 Move Watershed internals out of lesson prose into Sources and
      implementation.
