# Stepper contract

General rules:
[Component Authoring Contract](../component-authoring-contract.md).
Data-attribute rules:
[Data Attribute Vocabulary](../../packages/react-spar/docs/data-attribute-vocabulary.md).

## Data attributes

Stepper is **v2-owned** with no upstream Spar primitive (Table precedent), so
its state attributes are wrapper-emitted. Recorded here per rule 10.

- **Root carries the variants:** `data-orientation`, `data-mode`, `data-size`,
  plus the `data-linear` / `data-reverse` presence flags. Items are styled
  through root-level descendant selectors — no per-item variant duplication.
- **`data-state` (State, finite) lives on each item `<li>`:** `inactive` |
  `active` | `completed` — the wrapper owns the progress-state derivation
  because no primitive backs it (rule 7 does not apply).
- **`data-error` and `data-disabled` (State, presence) live on each item
  `<li>`.** They are modifiers rather than progress states, so an active or
  completed step can also carry the error/disabled treatment without losing its
  progress status.
- **`data-clickable` (State, presence) lives on each item `<li>`.** Present when
  pressing the step may change the active step (respects `disabled`,
  `isClickable`, and linear gating; never on the active step — its press
  re-emits `onStepClick` but cannot change the selection), consumed by the
  recipe for the cursor and hover affordances. Matches Chip's `data-clickable`
  vocabulary.
