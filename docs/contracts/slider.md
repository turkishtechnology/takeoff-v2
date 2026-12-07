# Slider contract

General rules:
[Component Authoring Contract](../component-authoring-contract.md).
Data-attribute rules:
[Data Attribute Vocabulary](../../packages/react-spar/docs/data-attribute-vocabulary.md).

## Data attributes

Slider is **v2-owned** with no upstream Spar primitive (Progress/Table
precedent), so its attributes are wrapper-emitted. Recorded here per rule 10.
Takeoff Core's `tk-slider` implements only pointer dragging, so the keyboard and
ARIA surfaces are authored in the wrapper rather than ported.

- **Root carries the variants and the shared state:** `data-size` (`small` |
  `base` | `large` — rail thickness and thumb diameter), `data-variant` (fill
  color), `data-orientation` (`horizontal` | `vertical` — a vertical rail runs
  bottom-to-top and takes its height from its container, since it has no
  intrinsic one), `data-range` (presence — the root renders more than one
  thumb), `data-track` (`normal` | `inverted` | `none` — the rail fill mode:
  `inverted` recolours the rail and band so the complement reads as filled,
  `none` drops the fill but keeps the rail), `data-tooltip` (`auto` | `always` |
  `never` — when the value bubble shows; `auto` reveals it on drag/focus), plus
  `data-disabled` / `data-readonly` / `data-invalid` / `data-required`, each
  resolved from the own prop or inherited through `useOptionalFieldContext` from
  a surrounding Field.
- **State that belongs to one handle lives on the thumb.** `data-thumb` (`min` |
  `max`) marks the **first and last** handles of a range so the recipe can style
  the ends independently. A range may carry more than two handles; a middle one
  is neither end, so it is left without the attribute rather than given a
  misleading value. `data-dragging` / `data-focus` (presence) reveal the value
  bubble and draw the focus ring. Rule 7 does not apply — no primitive backs
  this state, and a root-level mirror could not say _which_ handle is active.
- **The value is not a data attribute.** Thumb offsets and the filled band are
  continuous values, so the wrapper writes them as inline **style**
  (`inset-inline-start` on each thumb, `inset-inline-start` + `width` on
  `.tk-slider-range`) — a presentation attribute would lose to any stylesheet
  rule. Same rationale as Progress's fill width.
- **There is intentionally no root-level `data-dragging` mirror.** The recipe
  suppresses the position transition through the thumb's own attribute and a
  sibling selector, so duplicating it on the root would add a hook with no
  distinct consumer (rule 9).
- **The value bubble (`tooltip` slot) is a CSS-positioned node, not the Tooltip
  component.** `Slider.Thumb` renders `.tk-slider-tooltip` as a child of the
  handle, anchored in CSS and revealed by `[data-dragging]` / `[data-focus]`. It
  is deliberately not a floating `Tooltip`: an overlay would observe the moving,
  continuously-resizing bubble with a ResizeObserver, lagging the drag and
  tripping the browser's benign "ResizeObserver loop" warning. The bubble is
  `aria-hidden` — the value is announced once, through the thumb's
  `aria-valuenow` / `aria-valuetext`, and the thumb's `aria-describedby` stays
  pointed at the surrounding Field's description/error. `classNames` /
  `slotProps.tooltip` land on it, and `Slider.Thumb` children (a node, or a
  function of the thumb state) replace its content.
- **There is intentionally no `data-type` hook.** Takeoff Core's `tk-slider`
  picks its bottom indicator with a `type` prop, but an indicator is anatomy,
  not a variant — so `Slider.Ticks` is composed in instead, following the
  Input-modes-as-composition exception in the authoring contract. It styles
  itself by class; no root attribute mediates the choice.
