# Rating contract

General rules:
[Component Authoring Contract](../component-authoring-contract.md).
Data-attribute rules:
[Data Attribute Vocabulary](../../packages/react-spar/docs/data-attribute-vocabulary.md).

## Contract

This contract covers `Rating` (Core `tk-rating`): a single-choice score picked
from a row of stars, hearts, dots or numbered boxes.

| Decision area             | Contract                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Behavior owner            | **Spar `Radio`.** A rating is one choice out of `max`, so the root is a Spar radiogroup and every score a Spar radio item: Spar owns controlled/uncontrolled state, roving tabindex, Arrow / Home / End (selecting on focus), Space / Enter, `disabled` / `readOnly` / `required` / `invalid`, Field inheritance (label, description, error wiring) and the hidden native radios that carry the value into form data. The wrapper reads the group value back through Spar's `useRadioContext`. |
| Public API                | `<Rating value defaultValue onValueChange max type showValue itemLabel name disabled readOnly required invalid>`. Values are numbers (Slider precedent): the wrapper converts to and from Spar's string values inline. `max` defaults to `5`, `type` (`star` / `heart` / `dot` / `number`) to `star`. `showValue` prints the zero-padded score under each icon (Core `showRatingValue`). `itemLabel` is the item accessible-name template, default `'{value} of {max}'`.                       |
| Public parts              | `Rating.Item` (inherited — wraps Spar `RadioItem`; criterion 2, it is the focus target and owns the radio name). The root renders `max` default items when it has no children (Progress precedent), so `<Rating />` alone is the common case; children (`Rating.Item value={n}` per score) take over for custom icons, via a `({ fill, value }) => ReactNode` render-prop or plain nodes.                                                                                                      |
| Fill model                | Each item gets `data-fill` (`full` / `half` / `empty`) from the group value: `full` up to the value, `half` on the next item when the fractional part is at least .5 (Core's `semi`). Pointer hover previews the fill **in CSS only** (`:hover` / `:has(~ :hover)`), never through React state, and is off while the root carries Spar's `data-disabled` / `data-readonly`. Number items stamp `data-level` (1–5, the score bucketed over `max`) for Core's red-to-green scale.                |
| Half values               | Display only, as in Core: a fractional `value` / `defaultValue` (e.g. `3.5`) draws a half fill, but no item reads as checked and nothing is submitted. Picking always yields a whole score.                                                                                                                                                                                                                                                                                                    |
| Internal decorative slots | `icon` (the default star / heart / dot glyph, `aria-hidden`) and `value` (the `showValue` text) on `Rating.Item`. Reached through `classNames` / `slotProps`.                                                                                                                                                                                                                                                                                                                                  |
| Upstream Spar changes     | None. Spar `Radio` already covers keyboard, ARIA, Field and form submission, and exports `useRadioContext`.                                                                                                                                                                                                                                                                                                                                                                                    |
| Explicit non-goals (v1)   | No clearing (Spar radiogroups cannot deselect, Core has none — an upstream `allowDeselect` would come first), no half-step picking, no sizes (Core has one), no `role="img"` read-only variant (read-only stays an inspectable radiogroup), no RTL mirroring of the half fill, no custom colour props (theme tokens / `classNames`).                                                                                                                                                           |
| Blockers                  | None.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |

## Data attributes

- **The wrapper adds only `data-type` on the root** (`star` | `heart` | `dot` |
  `number`). Disabled, read-only, invalid and required are Spar-emitted on the
  radiogroup, and Spar's `data-state="checked"` marks the picked item.
- **`data-fill` is per item, derived from Spar's group value** read back through
  `useRadioContext`: `full` up to the value, `half` on the next item for a
  fractional part of .5 or more, `empty` after. It is a finite string rather
  than presence attrs (rule 6), and it is the only way a display-only fractional
  value reaches the recipe, since no item is checked then.
- **`data-level` (1–5) is emitted on number items only.** It buckets the score
  over `max` into Core's red-to-green scale; glyph types do not carry it.
- **The hover preview has no attribute.** The recipe derives it from `:hover`
  and `:has(~ :hover)`, so pointer movement never re-renders.
