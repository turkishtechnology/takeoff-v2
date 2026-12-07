# Calendar contract

General rules:
[Component Authoring Contract](../component-authoring-contract.md).
Data-attribute rules:
[Data Attribute Vocabulary](../../packages/react-spar/docs/data-attribute-vocabulary.md).

## Data attributes

Calendar is a **v2-owned, react-day-picker-backed** component with no upstream
Spar primitive (Table/TanStack precedent), so it introduces its own vocabulary
rather than inheriting one. Recorded here per rule 10.

- **The engine's own attributes are not mirrored** (rule 7). `react-day-picker`
  emits `data-mode`, `data-required`, `data-multiple-months`,
  `data-week-numbers`, `data-broadcast-calendar` and `data-nav-layout` on the
  root, and `data-day` (ISO date), `data-month`, `data-selected`,
  `data-disabled`, `data-hidden`, `data-outside`, `data-focused`, `data-today`
  on every day cell. The recipe reads those directly; duplicating them under a
  `tk-` spelling would be two names for one state.
- **The wrapper adds `data-size` on the root** — takeoff-v2's own visual scale,
  which the engine has no notion of. It drives the day-cell geometry through the
  `--tk-calendar-cell-size` custom property (a continuous value, so it is a
  property rather than an attribute — the Skeleton/Progress precedent).
- **`data-header-type` (Variant) is root-only and always present** (rule 8). It
  carries Takeoff Core's `tk-datepicker` header vocabulary (`basic` | `divided`
  | `light` | `primary` | `dark`); the recipe draws the caption row's divider or
  its boxed surface from it. The engine has no notion of a header treatment.
- **`data-view` (Variant) is root-only and always present.** `day` | `month` |
  `year` — which board the body is showing. `react-day-picker` has no month or
  year view, so both boards are wrapper-rendered and this is the only hook that
  names the current one. It doubles as the pin marker: because a board can
  replace the day grid on any calendar, the recipe keys on `[data-view]` to fix
  the body box so switching does not resize the card.
- **The caption triggers and the board re-emit `data-view`** (Accordion/Tabs
  per-node mirror precedent): on a trigger it names the board that button opens,
  on the board it names the one being shown, so the recipe can style either
  without an ancestor lookup.
- **The board's cells carry `data-selected` / `data-disabled`.** Rule 7 does not
  apply here — these nodes are wrapper-rendered, so no primitive emits state for
  them, unlike the day cells below.
- **`data-slot` reaches the engine's internal nodes through a `components`
  override map.** Each override adds the anchor and the slot's `slotProps`, then
  defers to the engine's own part, so rules 3 and 4 hold for a tree this package
  does not render itself.
- **One documented gap: `dropdownRoot` is class-only.** The span wrapping the
  month/year `<select>` (rendered only by `captionLayout="dropdown*"`) has its
  attributes hardcoded by the engine, so it carries no `data-slot` and
  `slotProps.dropdownRoot` does not reach it. The `<select>` inside it — which
  owns the semantics — is anchored as `dropdown`.
- **Range position is a class, not an attribute.** `range_start` /
  `range_middle` / `range_end` are the only selection states the engine does not
  express as `data-*`, so they arrive as
  `.tk-calendar-day-range-{start,middle,end}`. This is the one place the recipe
  keys on a class for state rather than an attribute, and the reason is
  upstream, not stylistic.
