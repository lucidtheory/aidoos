# Model Selection & Routing Decision Pack

**Recommendation:** route `rn_component_generation` to **claude-sonnet-5-5**
with `gpt-5.4-2026-03-05` as the cross-provider fallback — sonnet won on all
three axes that mattered: **92% pass rate** (vs 86%), **p95 latency 26s**
inside the 90s envelope (vs gpt-5.4's 171s, which violates it), and
**zero split-run variance** across 36 calls.

## The workflow

Generate a React Native component from a ticket in the biblealbum codebase —
one bounded file per call, convention-bound (shared `ui/Text` wrapper,
`LONG_COPY` localized copy, `get*StyleForLanguage` fonts), verified by
compiler + lint + semantic checks, then human review.

## What's in the pack

| File | Contents |
|---|---|
| `01_task_definition.md` | Unit of work, definition of done, axis scores, p95 + cost envelopes |
| `02_data_classification.md` | Every input classified; shapes/models eliminated with reasons |
| `prompt/component_prompt.md` | Six-part production prompt, versioned |
| `schema/output_schema.json` | Output contract: enums, provenance, needs_clarification escape hatch |
| `context_budget.md` | Token budget + cache-friendly ordering rationale |
| `golden_set/` | 12 tasks reconstructed from real commits + difficulty mix |
| `harness/` | Provider-agnostic eval runner + validator (resumable, recoverable) |
| `results/` | `results.csv` (108 calls), `analysis.md`, raws + generated candidates |
| `routing_rule.json` | Executable routing policy + telemetry field list |
| `model_decision_record.md` | The auditable decision |

## Method in one paragraph

Same prompt, context, and schema for every call; 3 runs per task per model
(108 total); pass = schema-valid **and** compiles under strict tsc **and**
passes eslint **and** imports resolve **and** required conventions used
**and** no forbidden patterns. The clarification task counts a correct
refusal as a pass. Failures were read individually — the model never got
blamed for a context gap (two tickets were patched mid-eval when the
models' clarification fields correctly diagnosed missing grounding).

## What the data showed

Sonnet-5-5 is primary. Haiku-5-5 was eliminated on quality: 50% pass —
its misses are convention violations that compile, exactly the class of
failure this pipeline exists to catch. The hard task failed identically
across all models (a stale `absoluteFillObject` typing pattern) — kept as
human-led work.
