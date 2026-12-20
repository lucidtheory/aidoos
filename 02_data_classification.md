# 02 — Data Classification

## Inputs the workflow touches

| Input | Contents | Classification | Minimum deployment shape |
|---|---|---|---|
| `src/utils/styleConstants.ts` | Font enums, spacing/color constants — proprietary source | Internal | Enterprise/dedicated endpoint, no training on data |
| `src/utils/style.ts` | Localized style helper functions — proprietary source | Internal | Same |
| `prompt/skeletons/language_skeleton.ts` | Export signatures + copy-table keys from `utils/language.ts` | Internal | Same |
| `src/ui/Text.tsx`, `src/components/Button.tsx`, `src/components/OffsetButtons.tsx` | Exemplar components — proprietary source | Internal | Same |
| `specs/WheelPickerViewNativeComponent.ts` | Native codegen spec (hard task only) | Internal | Same |
| Ticket text | Feature description, acceptance criteria — no user data | Internal | Same |
| Model output (generated code) | Proprietary-derived source returned to us | Internal | Same |

**Highest classification present: Internal.** No Public data (repo is private),
no Confidential or Regulated payloads — the app holds no user accounts, the
tickets contain no identifiers, and no logs/fixtures/screenshots are sent.
The only plausible leak path would be pasting a production crash trace into a
ticket, which the workflow does not do; tickets are authored, not imported.

## Shapes/models explicitly eliminated

| Eliminated | Reason |
|---|---|
| Public consumer chat surfaces (free ChatGPT/Claude.ai web tiers) | No contractual guarantee against training on proprietary source; no audit trail |
| Any endpoint without a zero-retention / no-training agreement | Internal-class source requires it contractually, not by assumption |
| Self-hosted open weights | Viable for Internal data but unjustified here: adds GPU serving + maintenance cost for a data class that enterprise endpoints already cover |
| On-device models | Same reasoning — capability ceiling below the task's convention-adherence bar |

**Selected shape: enterprise API endpoints with no-training terms** (OpenAI API
project key; Anthropic API or Google Gemini API as the cross-provider fallback).
Region pinning is not triggered at Internal class.
