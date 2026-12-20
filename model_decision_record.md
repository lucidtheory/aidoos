# Model Decision Record — RN component generation from tickets

| Field | Value |
|---|---|
| Workflow | `rn_component_generation` — ticket → one component file in `biblealbum` |
| Owner | Esdras Etrenne |
| Task class | Generation (single-file, contract-bound, delegate-with-review) |
| Date | 2026-12-19 |
| Review date | 2027-03-19 (quarterly) or on any provider version change |

## Data classes involved

Internal only: proprietary source files, ticket text, generated code. No
user/customer/regulated data enters the prompt — tickets are authored, not
imported; no logs, fixtures, or screenshots are sent. Full table in
`02_data_classification.md`. Gate fails closed on anything above Internal.

## Selected model + deployment shape

**claude-sonnet-5-5** (pinned; Anthropic enterprise API via `ant` CLI
credentials — no-training terms, structured-output enforcement via
`--output-config.format`, effort `medium`).

## Alternatives considered and rejected

| Candidate | Rejected because |
|---|---|
| gpt-5.4-2026-03-05 (OpenAI) | 86% vs 92% pass, p95 171s **violates the 90s latency envelope**, 2/12 split-run tasks vs 0 — kept as same-tier cross-provider fallback instead |
| claude-haiku-5-5 (Anthropic) | 50% pass at 15× lower cost — a false economy: failures are convention violations (reinventing HintPill, dropped pointerEvents, no LONG_COPY fallback) that compile cleanly and pass eyeball review |
| Public consumer chat tiers | No no-training guarantee for proprietary source; eliminated at classification step |
| Self-hosted / on-device | Justified for Regulated data; unnecessary overhead for Internal class |

## Privacy controls applied

- Payloads classified Internal; classification gate in `routing_rule.json`
  rejects anything above it (fail closed)
- Enterprise API endpoints with contractual no-training terms only
- Prompt carries no user data; tickets are authored
- Provider response ids persisted per call (recovery + audit trail)

## Evaluation evidence

Golden set: 12 tasks reconstructed from real component-adding commits in the
repo (7 routine / 3 moderate / 1 hard / 1 clarification), 3 runs per model.
Checks: deterministic — JSON schema, `tsc --noEmit` strict, project eslint,
required export; semantic — imports resolve to real files, required
convention helpers present, forbidden-pattern scan, refusal correctness.

Sonnet: 33/36 (routine 21/21, moderate 9/9, clarify 3/3, hard 0/3).
The hard-task 0/9 across ALL models is a systematic version-drift failure
(`absoluteFillObject` vs RN 0.87 types), not a model ranking signal —
flagged for human-led implementation or types-aware grounding.

## Cost per unit

**$0.044/component** at measured usage (~17k in / ~2.5k out); ceiling is
$0.25 × 40/mo = $10/mo. Actual projected spend: ~$1.80/mo.

## Fallback

`gpt-5.4-2026-03-05` (OpenAI) — different provider, same tier. Trigger:
429/5xx twice, circuit breaker, or check-failure escalation (once).

## Telemetry emitted per call

model + pinned version, prompt_version, task_id + difficulty, provider +
response id, tokens (billed_in/cached/cache_write/out), latency_ms +
wall_time_ms, cost_usd, repairs + repair_succeeded, schema_errors, per-check
results, workflow name + ticket correlation id. The prompt_version × repairs
join answers "did a prompt change raise the repair rate" directly.
