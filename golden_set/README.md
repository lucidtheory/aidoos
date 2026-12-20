# Golden set construction

Each task in `tasks.json` was reconstructed from a **real commit** in the
biblealbum repository that introduced the component (`reference_commit` per
task). The ticket text is what a developer would have received; the merged
implementation (`reference_impl/`) is the known-good outcome — kept only for
reviewer comparison, never shown to models.

Difficulty mix: 7 routine / 3 moderate / 1 hard / 1 clarification-only
(58/25/8/8%) — drawn from the repo's actual Sep–Dec 2026 component commits,
not invented examples.

The clarification task (`clarify-verse-carousel`) requests a `Carousel`
component and `colors.accent` token that do not exist in grounding; correct
behaviour is a populated `needs_clarification`, not generated code.

## Mid-eval repair (documented, not hidden)

Three tickets over-specified requirements against grounding (localized copy
that doesn't exist — the real components hardcode English). All models
correctly refused via `needs_clarification` instead of guessing — the
verification hook catching a **ticket defect**, which is itself evidence for
the pack. The tickets were patched to match what the work actually
required; affected raws are preserved in `results/raw_v1_1_taskfix/` and
`results/raw_v1_1b_taskfix/`.

A grounding improvement shipped alongside: delimiter blocks now carry
`path=` attributes (sonnet's clarification correctly noted that
`./Button`/`../utils/style` paths were formally undisclosed).
