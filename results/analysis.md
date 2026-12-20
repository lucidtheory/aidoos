# Results — model comparison

12 golden-set tasks × 3 models × 3 runs = **108 calls**, identical prompt
(v1.1), grounding, and settings per row. Full per-call data: `results.csv`;
raw responses incl. provider response ids: `raw/`; generated candidates:
`generated/`. Total spend: **$3.31**.

## Headline comparison

| Model (pinned) | Pass | Rate | p95 latency | Median | $/task | Repairs | Split-run tasks |
|---|---|---|---|---|---|---|---|
| claude-sonnet-5-5 | 33/36 | **92%** | 26s | 13s | $0.044 | 0 | 0/12 |
| gpt-5.4-2026-03-05 | 31/36 | 86% | **171s** | 45s | $0.045 | 0 | 2/12 |
| claude-haiku-5-5 | 18/36 | 50% | 27s | 13s | $0.003 | 0 | 4/12 |

## By difficulty segment (pass/total)

| Model | routine (7) | moderate (3) | hard (1) | clarification (1) |
|---|---|---|---|---|
| claude-sonnet-5-5 | 21/21 | 9/9 | 0/3 | 3/3 |
| gpt-5.4-2026-03-05 | 20/21 | 8/9 | 0/3 | 3/3 |
| claude-haiku-5-5 | 11/21 | 4/9 | 0/3 | 3/3 |

## What the failures actually were

- **haiku: convention violations, not syntax.** Its code compiles; it fails
  semantic checks — rebuilds `HintPill` instead of reusing it (3 tasks),
  drops `pointerEvents="box-none"/"none"` (4 tasks), skips the
  `LONG_COPY`/`DEFAULT_LANGUAGE` fallback (3 tasks), ignores `usePressRepeat`
  (1 task). Cheap-tier fluency without convention adherence: the failures are
  user-visible (a pill that swallows touches) but review-invisible.
- **all models, wheel-picker-sheet (0/9): version drift.** Every run wrote
  `...StyleSheet.absoluteFillObject` — present in RN runtime/docs/training
  data but absent from RN 0.87's type declarations (`absoluteFill` is the
  typed API and the codebase's actual pattern). tsc caught it; eyeballing
  the diff would not have. Textbook Chapter-1 failure mode, caught by the
  deterministic gate it prescribes.
- **clarification trap: all models 3/3.** Every model correctly populated
  `needs_clarification` naming the missing `Carousel`/`colors.accent`
  instead of inventing imports. The verification hook works.
- **gpt-5.4 latency scales with difficulty** (13s routine → 63s hard, effort
  medium); sonnet holds ~13s across segments. gpt-5.4's p95 of 171s
  **exceeds the 90s p95 budget** — a stated-envelope violation, not a vibe.
- **Variance:** sonnet produced identical pass/fail on every task across all
  3 runs; haiku disagreed with itself on 4/12 tasks — its 50% average is
  also unstable run-to-run.

## Decision

**Primary: claude-sonnet-5-5** — best pass rate, zero split-run variance,
6.6× better p95, and the only shortlisted model inside both envelopes
(p95 ≤ 90s; $0.25/component).
**Escalation + cross-provider fallback: gpt-5.4-2026-03-05** — same tier,
different provider; used on check-failure escalation or provider outage.
**Eliminated: claude-haiku-5-5** — 15× cheaper but loses ~half of routine
tasks on exactly the conventions this workflow exists to enforce. Routing
routine work to it would trade real correctness for $0.04/component.

## Honest caveats

- Two tickets needed mid-eval repair (under-specified vs. grounding — the
  models' clarification fields correctly diagnosed the gap). Patched
  tickets re-ran; originals archived in `raw_v1_1_taskfix/` +
  `raw_v1_1b_taskfix/`. The skeleton also gained the `ITextStruct`/
  `LONG_COPY` export shape, affecting all tasks marginally — documented,
  not hidden.
- n=12 tasks is small; treat per-segment rates as directional. The
  routine-segment separation (95–100% vs 52%) is the load-bearing finding
  and has n=21 per model.
- gpt-5.4's latency includes background-mode polling overhead (~4-8s/call);
  median-segment comparison is the fairer read, and it still loses.
