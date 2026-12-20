# Context Budget — component generation call

Target window: 128k tokens (smallest window among shortlisted models; budget
fits with ~85% headroom). Token estimates use ~3 chars/token for TypeScript.

| Segment | Tokens | Content |
|---|---|---|
| System policy | ~700 | Role, scope, project conventions |
| STYLE_CONSTANTS | ~4,800 | `styleConstants.ts` (640 lines, full) |
| STYLE_HELPERS | ~1,600 | `style.ts` (173 lines, full) |
| LANGUAGE_API | ~900 | skeleton: export signatures + LONG_COPY keys |
| UI_TEXT | ~350 | `ui/Text.tsx` (24 lines, full) |
| EXEMPLAR_A | ~1,300 | `Button.tsx` — localized font + haptic pattern |
| EXEMPLAR_B | ~1,900 | `OffsetButtons.tsx` — composition + context + RTL |
| Extra context | 0–1,500 | per-task files: HintPill.tsx for the 4 wrapper tasks, usePressRepeat.ts for the arrow button, the native wheel spec for wheel-picker-sheet |
| TICKET + task | ~500 | ticket text, target path, contract instructions |
| Reasoning reserve | ~3,000 | model thinking budget |
| Output reserve | ~2,500 | JSON response incl. ~60–120 line file |
| **Total** | **~16–18.5k** | |

## Ordering for cache friendliness

Stable prefix → volatile tail, fixed order:

1. System policy (never changes)
2. STYLE_CONSTANTS → STYLE_HELPERS → LANGUAGE_API → UI_TEXT (change only on repo edits)
3. EXEMPLAR_A → EXEMPLAR_B (fixed pair, chosen to be non-golden-set files)
4. Extra context (rarely used)
5. TICKET + constraints restatement + verification hook (volatile, always last)

Every prefix block is identical across all tasks and runs, so provider prompt
caching can hit on segments 1–4 (~9,350 tokens) on every call after the first.

Critical constraints are restated at the tail (step 5) to counter positional
attenuation — the conventions that models most often violate (ui/Text wrapper,
localized fonts, no invented imports) appear immediately before the output
instruction, not only in the system message.

## What was deliberately left out

- Full `utils/language.ts` (2,972 lines ≈ ~9k tokens of translated copy) —
  skeletonized to signatures + table keys; the copy strings are data the
  component never needs.
- `src/App.tsx`, screen components — too large, and the exemplar pair already
  demonstrates the conventions that matter.
