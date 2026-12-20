# Model Selection & Routing Decision Pack

**Recommendation:** route `rn_component_generation` — ticket → React Native
component file in the `biblealbum` repo — to **claude-sonnet-5-5**, with
`gpt-5.4-2026-03-05` as the pinned cross-provider fallback.

Three numbers: **92% pass rate** vs 86%, **p95 latency 26s** vs 171s (over
the 90s envelope), **zero split-run variance** — at identical
$0.044/component cost.

## Results

108 calls · 12 tickets reconstructed from real component commits ·
3 models × 3 runs · identical prompt/context/schema per row · $3.31 total

| Model (pinned) | Pass | p95 | Median | $/component | Split runs |
|---|---|---|---|---|---|
| **claude-sonnet-5-5** | **33/36** | **26s** | 13s | $0.044 | **0/12** |
| gpt-5.4-2026-03-05 | 31/36 | 171s | 45s | $0.045 | 2/12 |
| claude-haiku-5-5 | 18/36 | 27s | 13s | $0.003 | 4/12 |

Segment breakdown and failure taxonomy:
[results/analysis.md](results/analysis.md) · per-call data:
[results/results.csv](results/results.csv) · raw responses with provider
ids: [results/raw/](results/raw/) · checked candidates:
[results/generated/](results/generated/)

**What "pass" meant:** schema-valid (provider-enforced) · compiles under
`tsc --strict` in the real repo · project eslint · required export ·
imports resolve to real files · required conventions (`HintPill` reuse,
`LONG_COPY` fallback, `pointerEvents`) · no forbidden patterns. A correct
`needs_clarification` refusal passes the trap task.

## Pack contents

| Requirement | Artifact |
|---|---|
| Task definition, axis scores, latency + cost envelopes | [01_task_definition.md](01_task_definition.md) |
| Data classification + eliminated shapes | [02_data_classification.md](02_data_classification.md) |
| Six-part production prompt (versioned) | [prompt/component_prompt.md](prompt/component_prompt.md) |
| Output contract (enums, provenance, needs_clarification) | [schema/output_schema.json](schema/output_schema.json) |
| Context budget + cache ordering | [context_budget.md](context_budget.md) |
| Golden set: 12 real tasks, difficulty mix, refuse case | [golden_set/](golden_set/README.md) |
| Eval harness + check battery | [harness/](harness/) |
| Routing rule + telemetry fields | [routing_rule.json](routing_rule.json) |
| Model decision record | [model_decision_record.md](model_decision_record.md) |

## Caveats

- Two golden-set tickets were repaired mid-eval after models' clarification
  fields correctly diagnosed missing grounding; originals preserved in
  `results/raw_v1_1*taskfix/`.
- The hard task failed identically across all 9 runs — every model wrote
  `StyleSheet.absoluteFillObject`, absent from RN 0.87's types. Kept as a
  version-drift finding, not a ranking signal.
- n=12 tasks; the load-bearing finding is routine-segment separation
  (95–100% vs 52%, n=21 per model).
