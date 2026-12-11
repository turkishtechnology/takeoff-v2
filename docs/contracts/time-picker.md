# TimePicker contract

General rules:
[Component Authoring Contract](../component-authoring-contract.md).
Data-attribute rules:
[Data Attribute Vocabulary](../../packages/react-spar/docs/data-attribute-vocabulary.md).

## Contract

This contract covers `TimePicker`, an inline panel for picking a time of day
(Takeoff Core `tk-datepicker` time body plus the Figma "timer" dial).

| Decision area             | Contract                                                                                                                                                                                                                                                                                                                                                                                                        |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Behavior owner            | **react-enhancement.** Spar has no time primitive (Slider/Progress precedent). The wrapper owns the value model (`Date` in, `Date` out, controlled when `value` is passed), step grids, `minTime` / `maxTime` clamping, the APG spinbutton keyboard model on every unit, the dial's active unit, and the hidden form input (Spar `InputField type="hidden"` when `name` is set).                                |
| Public API                | `mode` (`columns` / `dial`), `size`, `type`, `value` / `defaultValue` / `onValueChange(Date)`, `referenceDate`, `timeFormat` (`12` / `24`), `meridiem` (`column` / `toggle`), `hourStep` / `minuteStep` / `secondStep`, `showSeconds`, `compact`, `minTime` / `maxTime`, `isTimeUnavailable(time, unit)`, `name` / `form`, `disabled` / `readOnly` / `invalid` / `required` (inherited from `Field`), `labels`. |
| Public parts              | `TimePicker.Header` and `TimePicker.Footer` (consumer content: heading, apply button), `TimePicker.Body` (the picking surface; renders the body `mode` selects), `TimePicker.Meridiem` (criterion 1: `meridiem="toggle"` lets the consumer place the AM/PM control).                                                                                                                                            |
| Internal decorative slots | Columns, column, highlight, previous / next trigger, chevron, value group, value, separator (`columns` body); input group, input, input value, input label, input stack, input option, dial, dial face, hand, cap, number (`dial` body); option (meridiem). Reached through `classNames` / `slotProps`.                                                                                                         |
| Composition               | Inline only. A field-plus-popover time input is `Popover` + `TimePicker`, composed per usage — the same ruling as [DatePicker](../datepicker-contract.md). A date-and-time picker is `Calendar` + `TimePicker` sharing one `Date` through `referenceDate`.                                                                                                                                                      |
| Upstream Spar changes     | None.                                                                                                                                                                                                                                                                                                                                                                                                           |
| Explicit non-goals (v1)   | No `TimeField` / popover component, no parsing of a whole typed time string (each unit takes its own digits), no time-zone handling (the `Date` is local), no locale-driven 12/24 detection (`timeFormat` is explicit), no duration or range picking.                                                                                                                                                           |
| Blockers                  | None.                                                                                                                                                                                                                                                                                                                                                                                                           |

## Data attributes

TimePicker is **v2-owned** with no upstream Spar primitive and no third-party
engine (Slider/Progress precedent), so the whole vocabulary is wrapper-emitted.
Recorded here per rule 10. Takeoff Core's `tk-datepicker` ships only the column
body, and only bolted to a date field; the dial and the panel's own chrome come
from the Figma "timer" component.

- **Root carries the variants and the shared state:** `data-mode` (`columns` |
  `dial` — which body renders), `data-size` (`small` | `base` — the column
  scale), `data-type` (`basic` | `divided` | `light` | `dark` | `primary` — the
  panel treatment), `data-time-format` (`12` | `24`), plus `data-disabled` /
  `data-readonly` / `data-invalid` / `data-required`, each resolved from the own
  prop or inherited through `useOptionalFieldContext` from a surrounding Field.
- **The root carries no `data-*` for its own name.** The panel is a
  `role="group"` named by a surrounding Field label or by the consumer's
  `aria-label` / `aria-labelledby`; `TimePicker.Header` is a layout row and
  claims no labelling role, so there is nothing to mirror (rule 9).
- **`data-type` is the treatment, not a colour variant.** The values are the
  Card / Dialog / Drawer `*Type` family, not the semantic `data-variant` one, so
  the attribute is `data-type` — a future `data-variant` stays free to mean what
  it means everywhere else. Unlike Calendar's `headerType`, Core applies this
  vocabulary to the _body_ as well (`tk-datepicker-timepicker-body-light` /
  `-dark`), which is why the prop is `type` here and the whole panel repaints.
  Every colour in the recipe resolves through one `--tk-timepicker-*` palette on
  the root, so a treatment is a block of custom-property overrides rather than a
  parallel set of selectors.
- **`data-invalid` recolours the `dial` field border only.** The `columns` body
  has no bordered node to carry it — its band is a selection marker, not a
  control frame — so the state is announced on every unit as `aria-invalid` and
  drawn where a border already exists.
- **`data-empty` (State, presence) means nothing has been picked yet.** The body
  always shows _a_ time — the reference time, clamped into the bounds — so
  "empty" cannot be read off the rendered value; the recipe needs the attribute
  to mute an untouched panel.
- **`data-compact` is mirrored alongside `data-mode`,** for the same reason and
  with the same consumer: the dial body reads it to swap its axis. The column
  body ignores it — it has one shape — so the attribute is emitted whether or
  not the current body reacts to it, the way a variant attr always is (rule 8).
- **`data-mode` is mirrored onto the body.** Rule 7 would keep it on the root,
  but the two are not required to be in the same subtree: a `Popover.Content`
  commonly sits between them, and a descendant selector cannot cross that
  boundary. The mirror has a real consumer — the body's own layout — so it is
  not a speculative duplicate.
- **The meridiem toggle carries no `data-*` of its own.** `TimePicker.Meridiem`
  is a `role="radiogroup"` whose chosen option is marked with `data-selected`,
  the same key a value cell uses — the state is "this is the chosen one" either
  way, so it does not earn a second name (rule 10). Where the meridiem lives is
  a prop and the part renders or does not; there is no attribute for it because
  nothing styles off it (rule 9).
- **`data-unit` (`hour` | `minute` | `second` | `meridiem`) identifies what a
  node belongs to**, on each column, each `dial` field and each dial hand. It is
  not a variant of the component, so it stays off the root: the same panel
  renders two to four of them at once.
- **`data-active` (State, presence) lives on the `dial` field the dial edits.**
  One dial serves both fields, so the state is per-field and has no root-level
  meaning — the same reason Slider's `data-dragging` lives on the thumb.
- **`data-selected` / `data-disabled` on a value cell or dial mark** are the
  generated nodes' own state. They repeat what the unit's `aria-valuenow` and
  the bounds already say, but the recipe styles the cells individually and
  cannot compute either from CSS.
- **`data-blank` marks a padding cell, not an empty value.** A column past
  either end of its list still renders a cell so the selection band stays
  centred; naming it `data-empty` would collide with the root's, which answers a
  different question. Rule 10's "prefer extending an existing entry" is
  deliberately not applied here — the two states are unrelated.
- **The dial's geometry is not a data attribute.** Hand rotation and mark
  placement are continuous, so the wrapper writes them as an inline custom
  property (`--tk-timepicker-dial-angle`) and the recipe consumes it. Same
  rationale as Slider's thumb offset and Progress's fill width.
