# Progress contract

General rules:
[Component Authoring Contract](../component-authoring-contract.md).
Data-attribute rules:
[Data Attribute Vocabulary](../../packages/react-spar/docs/data-attribute-vocabulary.md).

## Data attributes

Progress is **v2-owned** with no upstream Spar primitive (Table precedent), so
its attributes are wrapper-emitted. Recorded here per rule 10.

- **Root carries the variants and state:** `data-type` (`linear` | `circular` —
  shape, mapped from the `appearance` prop per the Spinner/Badge precedent),
  `data-size` (`small` | `base` | `large` — visual scale), `data-variant` (fill
  color), `data-disabled` (presence — from the own `disabled` prop or inherited
  through `useOptionalFieldContext` from a surrounding Field),
  `data-indeterminate` (presence — from the `indeterminate` prop, which takes
  precedence over `value`; `aria-valuenow` is dropped alongside it), and
  `data-complete` (presence — the clamped value reached `max` on a determinate
  root; a styling hook for finished states, e.g. a success fill at 100%. It
  flips the instant the value reaches `max`, while the recipe's 0.3s fill
  transition may still be catching up — completion styling leads the fill
  slightly).
- **Parts re-emit what their recipes key off** (Tabs precedent): every part
  stamps `data-type`, and the indicator also stamps `data-indeterminate` to
  drive the looping sweep animation.
- **The progress value is not a data attribute.** It is a continuous number, not
  a finite state, so the rendered indicator writes it inline: the bar `width`
  (linear) or the arc circle's `stroke-dashoffset` (circular) — both as inline
  **style**, because a presentation attribute would lose to any stylesheet rule.
  Skipped entirely while indeterminate, where the recipe animates instead.
  `Progress` renders the default anatomy; `Progress.Track` and
  `Progress.Indicator` remain available when consumers need slot overrides.
