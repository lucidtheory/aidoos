# Model Selection & Routing Decision Pack

**Recommendation:** route `rn_component_generation` — ticket → React Native
component file in the `biblealbum` repo — to **claude-sonnet-5-5**, with
`gpt-5.4-2026-03-05` as the pinned cross-provider fallback.

Three numbers behind it: **92% pass rate** (vs gpt-5.4's 86%), **p95 latency
26s** inside the 90s envelope (vs 171s, which violates it), and **zero
split-run variance** across 36 calls — at identical $0.044/component cost.

## Results at a glance

108 calls · 12 tickets reconstructed from real component-adding commits ·
3 models × 3 runs each · identical prompt/context/schema per row · $3.31 total

| Model (pinned) | Pass | p95 | Median | $/component | Split-run tasks |
|---|---|---|---|---|---|
| **claude-sonnet-5-5** | **33/36 (92%)** | **26s** | 13s | $0.044 | **0/12** |
| gpt-5.4-2026-03-05 | 31/36 (86%) | 171s — over envelope | 45s | $0.045 | 2/12 |
| claude-haiku-5-5 | 18/36 (50%) | 27s | 13s | $0.003 | 4/12 |

| Pass by segment | routine (7) | moderate (3) | hard (1) | clarification (1) |
|---|---|---|---|---|
| claude-sonnet-5-5 | 21/21 | 9/9 | 0/3 | 3/3 |
| gpt-5.4 | 20/21 | 8/9 | 0/3 | 3/3 |
| claude-haiku-5-5 | 11/21 | 4/9 | 0/3 | 3/3 |

```mermaid
xychart-beta
    title "p95 latency vs the 90s budget (seconds)"
    x-axis ["sonnet-5-5", "gpt-5.4", "haiku-5-5"]
    y-axis "seconds" 0 --> 180
    bar [26, 171, 27]
    line [90, 90, 90]
```

Full numbers + failure taxonomy: [results/analysis.md](results/analysis.md) ·
per-call data: [results/results.csv](results/results.csv) · raw responses with
provider ids: [results/raw/](results/raw/) · candidates that were checked:
[results/generated/](results/generated/)

## Routing policy

```mermaid
flowchart TD
    T["Ticket submitted"] --> C{"Data class ≤ internal?"}
    C -- "no / unknown" --> H["Reject → route to human"]
    C -- "yes" --> S["claude-sonnet-5-5 · pinned · 300s timeout · strict schema"]
    S -- "provider 429/5xx ×2" --> G
    S --> V{"Checks: schema · tsc --strict · eslint · semantic"}
    V -- "pass" --> R["Human review → merge"]
    V -- "fail — escalate once, same prompt" --> G["gpt-5.4-2026-03-05 · OpenAI"]
    G --> V2{"Same checks"}
    V2 -- "pass" --> R
    V2 -- "fail" --> L["Failure log → becomes new golden-set case"]
```

Executable form, incl. retry policy and the full telemetry field list:
[routing_rule.json](routing_rule.json)

## What "pass" meant

All of: JSON-schema valid (provider-enforced) → compiles under `tsc --strict`
dropped into the real repo → passes the project's eslint → required export
present → every relative import resolves to a real file → required
conventions used (`HintPill` reuse, `LONG_COPY` fallback, `pointerEvents`) →
no forbidden patterns. On the clarification task, a correct
`needs_clarification` refusal counts as a pass.

## Where each rubric requirement lives

| Requirement | Artifact |
|---|---|
| Task definition, axis scores, latency + cost envelopes | [01_task_definition.md](01_task_definition.md) |
| Data classification + eliminated shapes/models | [02_data_classification.md](02_data_classification.md) |
| Six-part production prompt (versioned) | [prompt/component_prompt.md](prompt/component_prompt.md) |
| JSON Schema contract (enums, provenance, needs_clarification) | [schema/output_schema.json](schema/output_schema.json) |
| Context budget + cache-ordering rationale | [context_budget.md](context_budget.md) |
| Golden set: 12 real tasks, difficulty mix, refuse case | [golden_set/tasks.json](golden_set/tasks.json) + [construction notes](golden_set/README.md) |
| Eval harness (resumable, recoverable) + check battery | [harness/](harness/) |
| Results + analysis | [results/results.csv](results/results.csv) · [results/analysis.md](results/analysis.md) |
| Routing rule + telemetry fields | [routing_rule.json](routing_rule.json) |
| Model decision record | [model_decision_record.md](model_decision_record.md) |

## Caveats stated plainly

- Two golden-set tickets were repaired mid-eval after the models' own
  clarification fields correctly diagnosed missing grounding — a spec defect,
  not a model defect. Originals preserved in `results/raw_v1_1*taskfix/`.
- The hard task failed identically across all 9 runs: every model wrote
  `StyleSheet.absoluteFillObject`, absent from RN 0.87's types — systematic
  version drift caught by the compile gate, kept as human-led work rather
  than a ranking signal.
- n=12 tasks; per-segment rates are directional. The load-bearing finding is
  the routine-segment separation (95–100% vs 52%) with n=21 per model.
