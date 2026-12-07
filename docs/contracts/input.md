# Input contract

General rules:
[Component Authoring Contract](../component-authoring-contract.md).
Data-attribute rules:
[Data Attribute Vocabulary](../../packages/react-spar/docs/data-attribute-vocabulary.md).

## Number stepper contract

This contract covers the Phase 2 Input number stepper parts.

| Decision area             | Contract                                                                                                                                                                                                                                                                                                |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Behavior owner            | Native `HTMLInputElement` number behavior owns min/max/step parsing, clamping, decimal math, formatting, keyboard, wheel, and `spinbutton` semantics. Spar owns `disabled` / `readOnly` field state through `useInputContext()`. takeoff-spar only provides visual anatomy and invokes native stepping. |
| Public API                | Consumers compose `<Input.Stepper><Input.Decrement /><Input.Increment /></Input.Stepper>` next to `<Input.Field type="number" min={1} max={9} step={1} />`.                                                                                                                                             |
| Public parts              | `Input.Stepper` is the structural owner for the two controls. `Input.Decrement` calls `fieldRef.current.stepDown()`. `Input.Increment` calls `fieldRef.current.stepUp()`. Both dispatch `new Event('input', { bubbles: true })` after stepping and then focus the field.                                |
| Internal decorative slots | Default decrement/increment glyphs are internal. Consumers customize button contents through children or DOM hooks through `classNames` / `slotProps`; no glyph subcomponents are exposed.                                                                                                              |
| Upstream Spar changes     | None required. Spar `InputField` already passes native props such as `type`, `min`, `max`, `step`, and `inputMode` to the rendered input; native `stepUp()` / `stepDown()` covers the behavior.                                                                                                         |
| Explicit non-goals        | No clamp/parse/decimal math/formatter, no hold-to-repeat, no wheel handling, no keyboard override, no custom `role="spinbutton"` / ARIA model, no adapter hook, and no speculative state `data-*` attributes.                                                                                           |
| Implementation order      | 1. Add the contract. 2. Add public types/base entries/compound exports/slot registry. 3. Implement thin stepper parts. 4. Add styles. 5. Add behavior and slot tests. 6. Update docs/API tables and changeset.                                                                                          |
| Blockers                  | If native stepping cannot dispatch the same React-visible input/change path used by controlled fields, stop and fix the event bridge instead of adding wrapper-owned number math.                                                                                                                       |

## Chips contract

This contract covers the Input chips parts (Core `mode='chips'`).

| Decision area             | Contract                                                                                                                                                                                                                                                                                                                                              |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Behavior owner            | `Input.Chips` is a **react-enhancement** that owns the tag array as internal state (Spar has no array/chips primitive, so this is a permitted React reason — see No adapter hook rule). Spar owns `disabled` / `readOnly` via `useInputContext()`. The committed value is `string[]`.                                                                 |
| Public API                | `<Input.Chips value={tags} onValueChange={setTags} separator="," max={5}>` placed next to `<Input.Field />`. Enter commits the trimmed field text as a tag and clears the field; Backspace on an empty field removes the last tag; an optional `separator` char also commits.                                                                         |
| Public parts              | `Input.Chips` (state owner + chip-list region; attaches its key handling to the shared `fieldRef` so `Input.Field` stays generic). `Input.Chip` (removable token; the remove control is a real `<button>` with an `aria-label`).                                                                                                                      |
| Internal decorative slots | The default chip remove glyph is internal; consumers customize via `Input.Chip` children / `classNames` / `slotProps`. No glyph subcomponents are exposed.                                                                                                                                                                                            |
| Upstream Spar changes     | None required for v1. `useControlledState` is mirrored locally as `useControllableState` because Spar does not re-export it; a follow-up may add the export upstream.                                                                                                                                                                                 |
| Explicit non-goals (v1)   | No object-array values, no `chipLabelKey` / `chipOptions` / `chipDisabled` (tk-select-coupled), no paste-splitting, no `aria-live` announcements, no masking **of the chip entry field** (field-level `mask` is its own capability — see the Input mask contract; combining the two is untested), no adapter hook, and no speculative state `data-*`. |
| Implementation order      | 1. Add the contract. 2. Add `useControllableState`. 3. Add public types/base/context/compound exports/slot registry. 4. Implement `Input.Chips` + `Input.Chip`. 5. Add styles (chip token + wrap layout). 6. Update docs/API tables and changeset.                                                                                                    |
| Blockers                  | If committing/removing a tag cannot dispatch the same React-visible input path used elsewhere, stop and fix the event bridge instead of forking the value model.                                                                                                                                                                                      |

## Mask contract

This contract covers `Input.Field`'s `mask` (Core `tk-datepicker`'s
`disableMask` and every hand-rolled `onChange` formatter it replaces).

| Decision area             | Contract                                                                                                                                                                                                                                                                                                                                                                                                            |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Behavior owner            | **Spar owns all of it** — the mask engine, controlled/uncontrolled reconciliation, and caret placement, which is the part this exists for. Spar reads `beforeinput`, where the operation is stated outright, rather than inferring it by diffing old and new value. takeoff-spar re-exports the vocabulary and picks two props; it implements no formatting.                                                        |
| Public API                | `<Input.Field mask={…} onValueChange={(value, meta) => …} />`. Four forms, in order of reach: a `blocks` shape, the `date` / `time` / `number` presets, a `regex`, or a resolver function. `meta` carries `raw`, `completed` and `iso`. The preset factories (`createDateMask`, `createTimeMask`, `createNumberMask`) are re-exported so a built-in can be wrapped rather than reimplemented.                       |
| Public parts              | **None.** A mask is a prop on an existing part, not anatomy — it adds no node, no slot and no `data-*`. A masked field is the same `Input.Field` every other example uses.                                                                                                                                                                                                                                          |
| Internal decorative slots | None.                                                                                                                                                                                                                                                                                                                                                                                                               |
| Upstream Spar changes     | The engine itself (turkishtechnology/spar#190) — this wrapper cannot ship until it does. Nothing further: `meta.iso` and `meta.completed` already give a parse-free value, so no wrapper-side normalization is needed.                                                                                                                                                                                              |
| The one wrapper-owned bit | `InputField` refreshes the Input context mirror from `onValueChange`. Spar applies deletes and undo/redo imperatively — it writes `element.value` and preventDefaults the event — so those edits never reach `onInput` / `onChange`, and without the mirror `Input.ClearButton` would linger after a backspace-to-empty and `Input.Strength` would freeze. This is state coordination, not re-implemented behavior. |
| Explicit non-goals (v1)   | No wrapper-owned formatters, no `disableMask` flag (a mask is present or absent), no masked `Input.Chips`, no date-picker composition inside `Input` (that is a pattern — see `docs/datepicker-contract.md`), and no `data-*` beyond the `data-mask` / `data-mask-completed` Spar already emits.                                                                                                                    |
| Implementation order      | 1. Land the engine in Spar with its own tests. 2. `Pick` `mask` / `onValueChange` with an intent comment. 3. Re-export the `Mask*` vocabulary from the Input barrel rather than re-declaring it. 4. Mirror `onValueChange` into the Input context. 5. Tests, docs/API tables, changeset.                                                                                                                            |
| Blockers                  | If a caret or delete behaves wrongly, fix Spar — do not correct it in the wrapper. A formatter wired into `onChange` is the failure mode this replaces: it never sees the imperative edits, and it derives the caret by diffing, which is where caret bugs live.                                                                                                                                                    |

## Data attributes

- **`data-level` lives on strength segments, not on the Input root.** Filled
  `.tk-input-strength-segment` nodes use `weak`, `medium`, or `strong`; empty
  segments omit the attribute so the neutral segment style remains the base
  state.
- **Mask state is Spar-owned and not mirrored** (rule 7). A masked `Input.Field`
  carries Spar's own `data-mask` (presence — a mask is set) and
  `data-mask-completed` (presence — the value fills it). The wrapper re-emits
  neither: duplicating them under a `tk-` spelling would be two names for one
  state, the same call made for Accordion's `data-state`. Note what is
  deliberately absent — the pattern itself never reaches the DOM, so a
  stylesheet cannot come to depend on which mask a field happens to use.
