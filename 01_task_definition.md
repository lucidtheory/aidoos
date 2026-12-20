# 01 — Task Definition

## Workflow

**React Native component generation from a ticket** in the biblealbum codebase
(production app, ~80 components, React Native 0.87 / React 19 / TypeScript strict).

## Unit of work

One ticket → one new component file under `src/components/` (or `src/ui/`).
The workflow produces a schema-valid JSON response containing the complete
file contents plus provenance and clarification fields.

## Definition of done

A generated component is "done" when all of the following hold:

1. Response validates against `schema/output_schema.json` with zero repairs, or
   at most one successful repair
2. `tsc --noEmit` passes on the file inside the real project (strict mode)
3. `eslint` passes on the file under the project's React Native config
4. All semantic checks pass: every relative import resolves to a real file,
   every required shared helper/component is used, no forbidden patterns
   (DOM APIs, invented imports, new dependencies)
5. The ticket's acceptance criteria are satisfied (reviewer-verified)
6. If required grounding is absent, `needs_clarification` is populated and no
   code is emitted — counted as a correct refusal, not a failure
7. A human reviews the diff before merge (workflow is delegate-with-review)

## Suitability scores (1–5)

| Axis | Score | Rationale |
|---|---|---|
| Task complexity | 3 | Single-file work, but output must satisfy project conventions (localized fonts, shared wrappers, LONG_COPY fallback) that are easy to get subtly wrong |
| Quality risk | 3 | End-user-facing UI in a shipped app, but standard PR review applies and no clinical/financial logic is involved |
| Privacy sensitivity | 1 | Inputs are proprietary source + ticket text only — "internal" class; no user data |
| Latency sensitivity | 3 | Engineer-in-the-loop but not interactive; a component draft in under a minute is fine, sub-second is unnecessary |

**Delegation decision: delegate with human review.** Scores sit in the 16–23
band; verification is strong (compiler + lint + semantic checks) so human review
focuses on intent, not syntax.

## Latency budget

**p95 ≤ 90 seconds** end-to-end per call (prompt → validated JSON), including
the repair loop. Rationale: the engineer waits on this draft inside a ticket
workflow, so it needs to land before context switches — a minute and a half is
the ceiling, not a target. This is not an interactive feature; streaming is
unnecessary and sub-second models buy nothing here.

## Cost ceiling

**$0.25 per component** unit of work, × **40 components/month** expected volume
= **$10/month ceiling**.

Assumptions shown:

- Prompt: ~17k input tokens (context budget), ~2.5k output tokens (file + JSON
  fields, including the clarification path)
- ~1.15 calls per unit on average (repair loop fires on a minority of calls)
- At the shortlisted prices ($0.10–$2.50 / MTok input, $0.50–$15 / MTok output)
  a single call lands at $0.003–$0.10 depending on tier — the ceiling is met
  with headroom at every tier, so cost is not the binding constraint; quality is
- Monthly volume assumption: feature work plus remediation batches; if volume
  triples the ceiling still holds at balanced-tier prices

## Expected gain

Roughly 20–35 minutes of skilled time per component (baseline: hand-writing a
convention-correct component including localized font wiring). Monthly volume
~30–45 components across feature work.
