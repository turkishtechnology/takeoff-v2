# Data Attribute Vocabulary

Internal reference for `data-*` attributes emitted by components in
[`packages/react-spar/src/components`](../src/components). This document defines
the vocabulary and the rules for adding to it. The component
[Coding Standards](./coding-standards.md) governs how those attributes are
composed onto slot owner nodes.

## Categories

Every `data-*` attribute this package emits falls into exactly one category. The
category determines the value convention (presence vs string), where it belongs
in the DOM (root vs slot owner), and how CSS should consume it.

| Category     | Value shape               | Examples                         |
| ------------ | ------------------------- | -------------------------------- |
| **Anatomy**  | kebab-case string         | `data-slot`                      |
| **State**    | presence or finite string | `data-disabled`, `data-state`    |
| **Variant**  | string from a closed set  | `data-variant`, `data-size`      |
| **Semantic** | presence (layout/content) | `data-rounded`, `data-icon-only` |

A new `data-*` hook that does not fit a category is a design smell — surface it
in the component contract before shipping.

## Rules

Numbered for cross-reference from code comments and review notes.

1. **Slot keys are `lowerCamelCase`; `data-slot` values are `kebab-case`.**
   `createComponentBase().getSlotProps(...)` performs the conversion. Wrappers
   must not hand-write `data-slot` values unless a lower-level primitive already
   owns the slot node.
2. **Single-uppercase-boundary slot keys only.** `leadingIcon` is correct;
   `leadingICON` produces `data-slot="leading-i-c-o-n"`. The same rule is
   restated in
   [coding-standards.md → Slot names](./coding-standards.md#slot-names-and-emitted-classes).
3. **`data-slot` belongs on the canonical slot owner node**, not on arbitrary
   helper wrappers. Render overrides may replace content inside the owner node,
   but they must not remove the owner node itself.
4. **`slotProps` target the canonical slot owner node** — the same node that
   carries `data-slot`. Public compound parts must emit the same canonical
   `data-slot` anchors as the parity wrapper path.
5. **Boolean states use empty-string presence.** Pass `''` when active,
   `undefined` when inactive — `composeRootAttrs` drops `undefined` entries.
   This matches the `[data-disabled]` CSS selector pattern.
6. **Finite states use string values.** When a primitive exposes mutually
   exclusive states (`open`/`closed`, `loading`/`idle`/`error`), use a
   string-valued `data-state` rather than three separate presence attrs.
7. **State lives on the root** unless the underlying primitive already owns a
   state attribute on a child slot (e.g. Spar Accordion's per-item
   `data-state`).
8. **Variant attrs are always present on the root when they apply.** They are
   never omitted even when the value equals the default — recipes rely on stable
   presence for specificity.
9. **Every emitted `data-*` hook must have a real consumer** in styling,
   semantics, or docs. Speculative or "reserved" attrs do not ship. Add the
   attribute when the consumer lands, not before.
10. **One-off attributes require explicit justification** in the component's
    `base.ts`. Prefer extending an existing vocabulary entry over inventing a
    new one.

## Reference tables

These tables describe what is currently emitted by the package. They are the
source of truth — if code and tables disagree, the code is canonical and the
table needs updating.

### Anatomy

| Attribute   | Value     | Scope               | Purpose                                      |
| ----------- | --------- | ------------------- | -------------------------------------------- |
| `data-slot` | kebab-str | Every rendered slot | Identifies the logical part of the component |

### State

| Attribute            | Value      | Scope                      | Meaning                             |
| -------------------- | ---------- | -------------------------- | ----------------------------------- |
| `data-complete`      | presence   | Root (Progress, OtpInput)  | Value reached `max` / `length`      |
| `data-disabled`      | presence   | Root or Stepper item       | Component or step is disabled       |
| `data-dragging`      | presence   | Slider thumb               | Pointer currently controls it       |
| `data-error`         | presence   | Stepper item               | Step has an error treatment         |
| `data-fill`          | finite-str | Rating item                | `full` / `half` / `empty` fill      |
| `data-filled`        | presence   | OtpInput slot              | Box holds a character (Spar)        |
| `data-focus`         | presence   | Slider thumb               | Handle holds keyboard focus         |
| `data-indeterminate` | presence   | Root, Indicator (Progress) | Indeterminate; indicator animates   |
| `data-invalid`       | presence   | Root                       | Component is visually invalid       |
| `data-loading`       | presence   | Root                       | Component is in loading state       |
| `data-multiple`      | presence   | Root (ToggleButtonGroup)   | Group allows multiple pressed items |
| `data-pressed`       | presence   | Button / toggle group item | Toggle is pressed (Spar-emitted)    |

| `data-active` | presence | TimePicker `dial` field | The field the dial
currently edits | | `data-blank` | presence | TimePicker value cell | Padding
cell past the list's end | | `data-compact` | presence | TimePicker root, body |
Dial stacks under its fields | | `data-empty` | presence | Root (TimePicker) |
No time has been picked yet | | `data-readonly` | presence | Root (Slider) |
Value renders, interaction blocked | | `data-required` | presence | Root
(Slider) | Control is required | | `data-state` | finite-str | Primitive-owned
element | Mutually exclusive primitive state | | `data-state="open"` |
presence-str | Spar Accordion item/trigger | Disclosure is open (Spar-emitted) |
| `data-state="closed"` | presence-str | Spar Accordion item/trigger |
Disclosure is closed (Spar-emitted) |

### Variant

| Attribute          | Scope                         | Example values                                                            | Notes                                                                     |
| ------------------ | ----------------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| `data-variant`     | Root                          | `primary`, `danger`, `neutral`                                            | Semantic color treatment                                                  |
| `data-size`        | Root, Item                    | `base`, `large`, `small`                                                  | Duplicated to items by design where recipes need item-local selectors     |
| `data-mode`        | Root, Item                    | `button`, `link`, `default`, `compact`, `columns`, `dial`                 | Rendering or behavior mode                                                |
| `data-type`        | Root **or** Item              | `filled`, `outlined`, `grouped`, `divided`, `card`, `rectangle`, `circle` | Owner depends on component — see component decisions below                |
| `data-animation`   | Root                          | `shimmer`, `none`                                                         | Loading-animation mode (Skeleton)                                         |
| `data-orientation` | Root                          | `horizontal`, `vertical`                                                  | Axis of the component's layout or line                                    |
| `data-columns`     | Description root              | `1`, `2`, `3`, `4`                                                        | Column count of the item grid                                             |
| `data-placement`   | Timeline root                 | `alternate`, `start`, `end`                                               | Side of the line item content sits on                                     |
| `data-placement`   | Timeline, Anchor root         | `alternate`, `start`, `end`                                               | Side of the line item content sits on; Anchor: side of the track          |
| `data-placement`   | MegaMenu media                | `start`, `end`, `top`, `bottom`                                           | Where an image / card column sits in a mega menu panel                    |
| `data-columns`     | MegaMenu grid                 | `1`, `2`, `3`                                                             | Number of link columns                                                    |
| `data-thumb`       | Slider thumb                  | `min`, `max`                                                              | First / last handle of a range; middle handles carry none                 |
| `data-track`       | Slider root                   | `normal`, `inverted`, `none`                                              | Rail fill mode: `inverted` swaps rail/fill colours, `none` drops the fill |
| `data-tooltip`     | Slider root                   | `auto`, `always`, `never`                                                 | When the value bubble is shown (`auto` = on drag/focus)                   |
| `data-header-type` | Calendar root                 | `basic`, `divided`, `light`, `primary`, `dark`                            | Caption-row treatment (Core's `tk-datepicker` header vocabulary)          |
| `data-view`        | Calendar root, trigger, board | `day`, `month`, `year`                                                    | Which board the body shows; on a trigger, the board it opens              |
| `data-format`      | ColorPicker root              | `hex`, `rgb`, `hsl`                                                       | Active color notation                                                     |

| `data-size` | TimePicker root | `small`, `base` | Column scale; `small` is the
32px cell | | `data-time-format` | TimePicker root | `12`, `24` | Twelve- or
twenty-four-hour clock | | `data-type` | TimePicker root | `basic`, `divided`,
`light`, `dark`, `primary` | Panel treatment; repaints the surface, the band and
the ink | | `data-unit` | TimePicker unit | `hour`, `minute`, `second`,
`meridiem` | Which part of the time a column, field or hand belongs to |

### Semantic

| Attribute             | Component              | Meaning                                          |
| --------------------- | ---------------------- | ------------------------------------------------ |
| `data-icon-only`      | Button                 | No label content, only icon                      |
| `data-rounded`        | Button                 | Circular icon-only shape                         |
| `data-underline`      | Button                 | Label is underlined                              |
| `data-hide-arrows`    | Accordion root         | Auto-rendered arrows are hidden                  |
| `data-arrow-position` | Accordion root         | Layout intent for trigger arrows                 |
| `data-position`       | Radio root/item        | Indicator placement (`left` / `right`)           |
| `data-range`          | Slider root            | Root renders more than one thumb                 |
| `data-spread`         | Radio root             | Items share available space along the group axis |
| `data-level`          | Input strength segment | Strength tier for filled password meter segments |
| `data-level`          | Rating item (number)   | Score bucketed into the five-step colour scale   |
| `data-linear`         | Stepper root           | Steps follow a linear progression                |
| `data-reverse`        | Stepper root           | Signs and content flip along the cross axis      |

### Out-of-band attributes

These are emitted outside the component composition pipeline (`composeRootAttrs`
/ `buildSlotAttrs`). They follow the same rules but live at different layers.

| Attribute    | Layer                                                                | Purpose                                   |
| ------------ | -------------------------------------------------------------------- | ----------------------------------------- |
| `data-theme` | [`<TakeoffSparProvider>`](../src/provider.tsx) — written to `<html>` | Active theme name (consumed by token CSS) |

## Component-specific decisions

This section records intentional deviations from the default rules. Each entry
should explain **why** the deviation exists so reviewers do not "fix" it later.

### Progress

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

### Accordion

- **`data-type` lives on `AccordionItem`, not on the root.** Spar's
  `<Accordion>` root already emits its own `data-type="multiple"|"single"` for
  behavior mode. Adding takeoff-spar's visual `data-type="grouped"|"divided"` to
  the same element would shadow Spar's attribute and confuse CSS that relies on
  either vocabulary. Style accordion visual types via
  `.tk-accordion-item[data-type="grouped"]` /
  `.tk-accordion-item[data-type="divided"]`.
- **`data-mode` and `data-size` are emitted on both the root and the item.**
  Both elements receive the same value (cascade through context). The root copy
  is the global cascade anchor; the item copy gives CSS recipes a
  higher-specificity per-item selector without requiring an ancestor lookup
  (`.tk-accordion-item[data-mode="compact"][data-size="large"] { ... }`). This
  duplication is intentional, not a redundancy bug.
- **Open/closed state is owned by Spar.** `Accordion.Item` and
  `Accordion.Content` expose Spar's `data-state="open"` / `data-state="closed"`
  when they render. Do not mirror the same state with wrapper-owned attributes
  or local value matching — see rule 7 in the [Rules section](#rules).
- **`data-arrow-position` and `data-hide-arrows` live on the root.** They
  describe layout intent for the whole accordion and cascade naturally to every
  trigger via descendant selectors.

### Avatar

- **Root carries the variants:** `data-size` (`xxsmall` … `xxlarge`),
  `data-variant`, `data-type` (the `appearance` prop, per the Badge/Tabs
  precedent), and the presence flags `data-rounded` and `data-hide-shadow`.
  Inside `Avatar.Group` the resolved group `size` / `rounded` are what the root
  emits, so recipes never look up the group.
- **`data-status` is Spar's, not the wrapper's.** The Spar `Avatar` root emits
  the image loading status (`idle` | `loading` | `loaded` | `error`); the recipe
  drops the backdrop on `loaded`. The wrapper adds no loading attribute of its
  own (rule 7).
- **`data-icon` on `Avatar.Fallback`** marks the default person glyph, which
  sits on the bottom edge instead of the centre.
- **`Avatar.Badge` is a Takeoff `Badge`.** It keeps the Badge root's `data-*`
  (`data-dot`, `data-variant`, …) and adds `data-avatar-badge`; the Avatar
  recipe sizes the dot from the avatar's `data-size`.
- **`Avatar.Group`** emits `data-size` and `data-compact`; the `+N` avatar it
  renders past `max` carries `data-overflow` and the `tk-avatar-group-overflow`
  class.

### Radio

- **`data-size`, `data-type`, and `data-position` are emitted on both the root
  and each item.** The root copy documents the resolved group defaults; the item
  copy lets the radio recipe style `.tk-radio-item` without an ancestor selector
  and allows per-item `position` overrides.
- **`data-invalid` is Spar-owned, root-only.** Spar emits it on the radiogroup
  root, resolving from its own `isInvalid` ↔ Field context chain. The wrapper
  forwards its `invalid` prop to Spar as `isInvalid` and does not call
  `useOptionalFieldContext` itself — Field resolution stays a single source of
  truth inside Spar. Per-item invalid styling is driven by the recipe's ancestor
  selector (`.tk-radio[data-invalid] .tk-radio-item ...`), so the wrapper does
  not mirror `data-invalid` onto items either. Per-item invalid is not a real
  concept (the wrapper's `invalid` is group-scoped).
- **`data-spread` lives on the root only.** It is a group layout hook. Items do
  not carry it because CSS can stretch direct `.tk-radio-item` children from the
  root selector.
- **Checked/unchecked state stays Spar-owned.** `Radio.Item` exposes Spar's
  `data-state="checked" | "unchecked"`; the wrapper recipe consumes that state
  for the indicator fill instead of mirroring selection in React.

### Rating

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

### Pagination

Pagination wraps the new Spar `Pagination` primitive. Recorded here per rule 10.

- **Root carries the variants:** `data-type` (`outlined` | `text` | `grouped` —
  Core's vocabulary), `data-mode` (`default` | `compact`) and `data-rounded`
  (presence). Every part is styled through root-level descendant selectors, so
  no part re-emits them. `data-disabled` / `aria-disabled` are Spar-emitted.
- **The current page is not mirrored** (rule 7). Spar's `Pagination.Item`
  carries `aria-current="page"` (and its own `data-current`); the recipe keys on
  `[aria-current='page']`.
- **Edge buttons carry Spar's `data-disabled`** next to the native `disabled`
  when there is no page to move to; the recipe styles `:disabled`.
- **The page-input width is a custom property, not an attribute.**
  `Pagination.PageJump` writes `--tk-pagination-digits` (the page count's digit
  count) inline, a continuous value (Skeleton precedent).

### Sidebar

Sidebar wraps the new Spar `Sidebar` primitive. Recorded here per rule 10.

- **Root carries the size:** `data-size` (`small` | `base` | `large`). Items and
  submenu triggers are styled through root-level descendant selectors, so no
  part re-emits it.
- **Collapsed state is Spar's:** `data-state` (`expanded` | `collapsed`) and
  `data-collapsed` (presence) on the root, mirrored as `data-state` on
  `Sidebar.Trigger`. The recipe keys every rail rule on `[data-collapsed]`.
- **`data-type` lives on `Sidebar.Header` and `Sidebar.Footer`**, not the root:
  each band picks its own style (`basic` | `divided` | `light` | `dark` |
  `primary` — the Card header vocabulary).
- **The current item is not mirrored** (rule 7). Spar's `SidebarItem` carries
  `aria-current="page"` (and its own `data-current`); the recipe keys on
  `[aria-current='page']`. `data-disabled` is Spar-emitted.
- **Submenu triggers carry Spar's `data-state`** (`open` | `closed`, always
  `closed` on the rail).
- **Widths are custom properties, not attributes:**
  `--tk-sidebar-expanded-width` / `--tk-sidebar-collapsed-width`, so a layout
  can read or override them (Pagination `--tk-pagination-digits` precedent).

### Listbox

Listbox wraps the new Spar `Listbox` primitive. Recorded here per rule 10.

- **Root carries the size:** `data-size` (`small` | `base` | `large`). Items are
  sized through root-level descendant selectors, so no part re-emits it.
- **Selection is Spar's:** options carry `aria-selected` and Spar's `data-state`
  (`checked` | `unchecked`); the recipe keys on `[data-state='checked']`.
  `data-highlighted` marks the active descendant and `data-disabled` a disabled
  option; both are Spar-emitted.
- **The focus border needs the list's focus:** the recipe draws it on
  `.tk-listbox-content:focus-visible [data-highlighted]`, so a pointer highlight
  on an unfocused list draws nothing.
- **`data-type` lives on `Listbox.Header` and `Listbox.Search`**, not the root,
  with the Sidebar / Card band vocabulary (`basic` | `divided` | `light` |
  `dark` | `primary`).
- **`data-variant` on `Listbox.Item`** (`neutral` | `info` | `danger`) is the
  wrapper's, the Figma item `variant`.
- **Invalid and disabled are Spar's** `data-invalid` / `data-disabled` on the
  root and on `Listbox.Content`, alongside the ARIA attributes. No
  `data-multiple`: nothing in the recipe depends on it, and
  `aria-multiselectable` already says it.

### Divider

Divider is **v2-owned** (no upstream Spar primitive), so the wrapper emits its
own vocabulary. All attributes live on the root.

- **`data-orientation`** (`horizontal` | `vertical`) mirrors the `orientation`
  prop and the `aria-orientation` the wrapper renders for non-decorative
  separators. The recipe draws the line on the matching axis.
- **`data-type` carries the line style** (`solid` | `dashed` | `dotted`) —
  reusing the `appearance` → `data-type` mapping established by Badge instead of
  inventing a `data-line` attribute. Dashed/dotted render via CSS gradients
  (repeating-linear for dashes, tiled radial for dots), not `border-style`, so
  the pattern stays legible at 1px thickness.
- **`data-align`** (`start` | `center` | `end`) positions the optional label
  along the line. It extends Table's `data-align` values with a root-scoped
  owner.
- **The label is a wrapper-owned slot, not a compound part.** Children render
  inside `.tk-divider-label` (`data-slot="label"`) — the same leaf-with-slots
  shape as Spinner's `indicator`.
- **There is intentionally no `data-has-label` attribute.** Both line segments
  are root pseudo-elements that flex-grow, so a label-less divider renders one
  continuous line purely in CSS — no runtime detection exists to mirror.

### Input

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

### Skeleton

Skeleton is **v2-owned** with no upstream Spar primitive (Spinner precedent), so
its attributes are wrapper-emitted. Recorded here per rule 10.

- **Root carries the variants only:** `data-type` (`rectangle` | `circle` —
  silhouette, mapped from the `shape` prop per the Spinner precedent) and
  `data-animation` (`shimmer` | `none` — the recipe hides the
  `.tk-skeleton-shimmer` strip when `none`).
- **Dimensions are not data attributes.** `width`/`height` are continuous
  values, so the wrapper publishes them to the recipe through the
  `--tk-skeleton-width` / `--tk-skeleton-height` custom properties on the root.

### Slider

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

### Stepper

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

### Timeline

Timeline is **v2-owned** with no upstream Spar primitive, so its vocabulary is
wrapper-emitted. Recorded here per rule 10.

- **Root carries the variants only:** `data-orientation` and `data-placement`
  (`alternate` | `start` | `end`). There is no per-item attribute: under
  `alternate` the recipe picks each item's side with `:nth-child`, and
  `:last-child` hides the trailing connector, so the wrapper never derives an
  item index.
- **The default dot is the empty indicator.** `.tk-timeline-indicator:empty`
  paints the dot; custom `indicator` content replaces it. There is no
  `data-custom` flag mirroring that — `:empty` already says it (rule 9).

### EmptyState

EmptyState is **v2-owned** with no upstream Spar primitive. It adds no new
attribute: the root carries `data-type` (the surface — `basic` | `light` |
`divided` | `dark` | `primary`, Core's panel vocabulary shared with Calendar's
`data-header-type` and TimePicker's `data-type`) and `data-size` (`small` |
`base`). Gaps between parts that may be missing are resolved with `:has()` in
the recipe, so there is no per-part presence flag (rule 9).

### Sign

Sign is **v2-owned** with no upstream Spar primitive. It adds no new attribute:
the root carries `data-variant`, `data-type` (the `appearance` prop, per the
Badge/Avatar precedent — `filled` | `filledLight` | `light` | `outlined` |
`outlinedLight`), `data-size` (`xxsmall` … `xxlarge`, Avatar's scale) and the
presence flag `data-rounded`. Whether the default status icon or consumer
children fill the `icon` slot is not mirrored in an attribute (rule 9).

### Description

Description is **v2-owned** with no upstream Spar primitive. Recorded here per
rule 10.

- **Root carries the variants:** `data-type` (`unaligned` | `aligned`),
  `data-orientation` (`horizontal` | `vertical`, the item default) and the new
  `data-columns` (`1` – `4`), from which the recipe builds the grid tracks.
- **Items repeat the resolved `data-orientation`** (rule 7 exception): an item
  may override the root's orientation, so the recipe reads the item's own
  attribute instead of combining the root's with a per-item override.
- **No presence flag for the icon or separator** (rule 9): whether a label has
  an icon is read with `:has(.tk-description-label-icon)`.

### MeterGroup

MeterGroup is **v2-owned** with no upstream Spar primitive (Progress precedent).
Recorded here per rule 10.

- **Root carries the layout variants:** `data-orientation` (`horizontal` |
  `vertical`) and `data-size` (`small` | `base` | `large` — rail thickness).
  `MeterGroup.Legend` re-emits `data-orientation` because it also renders on its
  own, outside a root.
- **Item colour is `data-variant`** on each segment, legend item and card
  (`info` | `success` | `danger` | `warning` | `purple` | `dark`) — the existing
  semantic-colour hook, extended with Figma's two extra rail colours.
- **`data-marker` is new** (`circle` | `square` | `line` | `icon`) on
  `MeterGroup.LegendItem`: the marker shape, or `icon` when an icon node
  replaces it. It is a closed set the recipe keys off, so it is a variant
  attribute, not a presence flag.
- **The segment size is not a data attribute.** It is a continuous share of the
  rail, written inline as the custom property `--tk-meter-group-segment-size`;
  the recipe applies it as `width` or `height` by orientation (the Progress
  indicator ruling).

### Calendar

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

### Table

Table is a **v2-owned, TanStack-backed** component with no upstream Spar
primitive, so — unlike the Spar wrappers — it introduces its own `data-*`
vocabulary rather than inheriting one. Recorded here per rule 10. All values
follow the standard conventions (presence = `''`, finite = string).

- **Root carries the visual variants/state.** `.tk-table` emits `data-size`
  (`xsmall` | `small` | `base`), `data-striped`, `data-bordered`,
  `data-sticky-header`, and `data-loading`. Density padding cascades from the
  root via descendant selectors (`.tk-table[data-size='small'] .tk-table-cell`),
  matching the Accordion/Radio root-cascade precedent.
- **`data-scrolled` (State, presence) on the scroll viewport.**
  `.tk-table-viewport` gains it once `scrollTop > 0`, letting the recipe reveal
  the sticky-header shadow only after the body has scrolled under it.
- **`data-align` (Variant) lives on every header + body cell.** `start` |
  `center` | `end`; drives `text-align`. Header cells may override via
  `meta.headerAlign`; otherwise they inherit the column `align`.
- **`data-sticky` (Variant) marks pinned cells.** `left` | `right` on
  `.tk-table-header-cell` / `.tk-table-cell` / the selection + expand utility
  cells. The per-edge offset and 3-layer z-index are inline `style` (computed by
  the wrapper, RFC §6.5); the recipe keys on `data-sticky` only for the opaque
  background + edge shadow. **Pinned columns must be contiguous against their
  edge** (all `left` pins at the start, all `right` pins at the end); the offset
  math sums same-edge widths and assumes no unpinned column sits between them.
  Dev builds warn on a non-contiguous pin set.
- **Sorting splits across two nodes by design.** The `<th>` carries the a11y
  source of truth `aria-sort` plus a `data-sortable` presence flag (cursor); the
  chevron glyph `.tk-table-sort-icon` carries `data-direction` (`asc` | `desc` |
  `none`). `data-direction` is **not** a duplicate of `aria-sort` — it is a
  node-local hook so the recipe can rotate the glyph without an ancestor lookup
  (same rationale as Accordion's per-item mirror).
- **`data-selected` (State, presence) lives on the body `<tr>`.** Row selection
  is React/TanStack-owned (no Spar primitive backs it), so unlike Radio/Checkbox
  the state is wrapper-emitted here.
- **`data-selection-mode` (Variant) on the selection cell.** `single` |
  `multiple` — lets the recipe distinguish the radio vs. checkbox affordance
  column.
- **`data-fixed-layout` (State, presence) on the root.** Emitted once
  `columnResizing` is on and any column has a user width. The recipe switches
  `.tk-table-table` to `table-layout: fixed` and clips the cells; it sits on the
  root so the cell rules cascade like the other root variants.
- **`data-resize-mode` (Variant) on the root.** `fit` | `expand`, emitted while
  `columnResizing` is on. With `expand` and `data-fixed-layout`, the recipe
  sizes the bordered viewport to the table (`width: fit-content`, capped at
  `100%`), so a narrowed table's border narrows with it.
- **`data-resizing` (State, presence) on the dragged resize handle.** Node-local
  so the recipe can keep the active handle's line drawn while the pointer has
  left it; the root reads it through `:has()` for the `col-resize` cursor rather
  than duplicating it.
- **`data-active` (State, presence) on the filter trigger.** Marks a column
  whose filter currently narrows the data. The trigger is the Spar
  `Popover.Trigger` owner node (which emits its own `data-slot="root"`), so the
  filter button/panel are styled by class (`.tk-table-filter-button` /
  `.tk-table-filter-panel`) rather than a Table `data-slot` anchor.

### Carousel

Carousel's behavior is **Spar-owned** (the headless `Carousel` primitive), and
Spar emits its state hooks; the wrapper adds two layout keys. Recorded here per
rule 10.

- **`data-orientation` (Variant) on the root**, from Spar: the axis the slides
  move along.
- **`data-controls-placement` (Semantic, `inside` | `outside`) and
  `data-controls-position` (Semantic, `distributed` | `start` | `end`) on the
  root**, wrapper-emitted: the recipe lays out `Carousel.Controls` and reserves
  room for `outside` from them.
- **`data-active` (State, presence) on `Carousel.Slide`**, from Spar, while the
  slide is inside the visible window (the others are `inert`), and **on each
  indicator** of `Carousel.Indicators` for the current page (with
  `aria-current="true"`).
- **No autoplay state attribute.** The play/pause glyph is chosen in render from
  Spar's `isPlaying`, so nothing styles it.

### Chat

Chat is **v2-owned** with no upstream Spar primitive, so its vocabulary is
wrapper-emitted. Recorded here per rule 10.

- **Root carries the layout:** `data-layout` (`single` | `split` — a
  `Chat.ConversationList` is mounted) and `data-view` (`list` | `thread` — which
  pane a narrow split chat shows; the recipe reads it only together with
  `data-layout="split"` inside a container query), plus `data-disabled` /
  `data-readonly`.
- **State that belongs to one message lives on its row:** `data-own` (presence),
  `data-status` (`sending` | `sent` | `delivered` | `read` | `failed` —
  consumer-driven, like Upload's per-item `data-status`), `data-deleted`,
  `data-deleting` (deleted, but still restorable during `undoWindow`; set
  together with `data-deleted`), `data-grouped` (continues the previous
  message's group), `data-editing` (the composer is editing or answering it),
  `data-highlighted` (a quote or the pinned bar just jumped to it; cleared after
  a moment) and `data-pinned` (its id is in `pinnedIds`). The status glyph
  re-emits `data-status` so the recipe colours it without an ancestor lookup.
- **`data-drag-state` (`accept` | `reject`) on `Chat.Composer` while files are
  dragged over it (`allowAttachments`) — Upload dropzone's attribute and
  resolver, plus `reject` while a message is being edited.
- **`data-selected` / `data-unread` (State, presence) on `Chat.Conversation`.**
  `aria-current="true"` carries the selection for assistive technology.
- **`data-editing` (State, presence) on `Chat.Composer`** while it edits a
  message.

### ColorPicker

ColorPicker is **v2-owned** with no upstream Spar slider or area primitive, so
its vocabulary is wrapper-emitted. Recorded here per rule 10.

- **Root:** `data-layout` (`vertical` | `horizontal` — the `orientation` prop;
  Chat's attribute rather than `data-orientation`, because the Slider recipe
  reads `[data-orientation='vertical']` from any ancestor and would turn the
  hue/alpha rails upright; re-emitted on `ColorPicker.Panel`, whose grid it
  drives), `data-format` (`hex` | `rgb` | `hsl` — the active notation; the
  recipe widens the alpha field under `rgb` / `hsl`) and the Field-inherited
  `data-disabled` / `data-readonly` / `data-invalid`.
- **Area:** `data-disabled` / `data-readonly` on the plane (cursor and muting),
  and Slider's thumb vocabulary — `data-dragging`, `data-focus` — on its
  `role="slider"` thumb.
- **`data-selected` (State, presence) on `ColorPicker.Swatch`** when it matches
  the current value; `aria-pressed` carries it for assistive technology.
- Colors are never `data-*`: the component sets `--tk-color-picker-color`,
  `--tk-color-picker-hue` and `--tk-color-picker-opaque` inline and the recipe
  paints with them.

### TimePicker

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

### CurrencyInput

CurrencyInput is **v2-owned** composition: its row is `Input`'s element and its
field is `Input.Field` with Spar's `number` mask, so it inherits their
vocabulary (`data-invalid`, `data-disabled`, `data-mask`, …) and adds one key.
Recorded here per rule 10.

- **`data-currency` (Variant) on the root** carries the active ISO 4217 code.
  The value is open-ended data rather than a fixed enum, but it is the root's
  configuration in the same sense as `data-size`, so it lives with the variants.
  It exists so a recipe can widen the trigger for a long code without a
  JavaScript hook.
- **No `data-*` of its own on `CurrencyInput.Symbol`** beyond `data-slot`: the
  code is already on the root.

### PhoneInput

PhoneInput is **v2-owned** composition: its row is `Input`'s element and its
field is `Input.Field` with a libphonenumber-js mask resolver, so it inherits
their vocabulary (`data-invalid`, `data-disabled`, `data-mask`,
`data-mask-completed`, …) and adds none. Recorded here per rule 10.

- **No `data-country` on the root**: no recipe styles a country differently, so
  the key would have no consumer (rule 9). The country is reachable through
  `onCountryChange` and the picker's hidden input.
- **`data-mask-completed` means "valid"** here: the resolver reports
  libphonenumber-js's `isValid()` as `completed`.
- **No `data-*` of its own on `PhoneInput.DialCode`** beyond `data-slot`.

### OtpInput

The root wraps Spar's `OtpInput` and each box is a Spar `OtpInputSlot`, so state
attributes are Spar-owned and not mirrored (rule 7).

- **Spar emits the state:** `data-invalid`, `data-disabled`, `data-readonly` and
  `data-complete` (presence — the value has `length` characters) on the root;
  `data-filled` (presence) on each box that holds a character.
- **The root carries the size:** `data-size` (`small` | `base` | `large`,
  Input's scale); the recipe sizes the boxes through a descendant selector.
- **No `data-*` on `OtpInput.Group` / `OtpInput.Separator`** beyond `data-slot`.

### Anchor

Anchor wraps Spar's `Anchor` and `AnchorLink`; the root `list`, the link `item`
and `Anchor.Group` are React-enhancement markup. Recorded here per rule 10.

- **Variants on the root:** `data-size` (`small` | `base` | `large`) and
  `data-placement` (`start` | `end`, the side of the track and the
  current-section indicator; Timeline's attribute, without `alternate`). Links
  read them from the root in the recipe; nothing is duplicated onto parts.
- **Spar emits the state, not mirrored (rule 7):** `data-active` (presence) on
  the current `Anchor.Link`, next to `aria-current="location"`, and
  `data-disabled` (presence) next to `aria-disabled`.
- **Nesting is not an attribute.** `Anchor.Group` publishes its level as the
  `--tk-anchor-depth` custom property (inline style, as Carousel's
  `--tk-carousel-index`), which the indicator uses to reach the root track;
  nested link sizing keys on the `.tk-anchor-group` ancestor.

### ContextMenu

ContextMenu wraps Spar's `ContextMenu`, which runs `DropdownMenu`'s content and
items, so it adds no vocabulary. Recorded here per rule 10.

- **Spar emits the state:** `data-state` (`open` | `closed`) and `data-disabled`
  on `ContextMenu.Trigger`; `data-state`, `data-side` and `data-align` on the
  panel; `data-highlighted` / `data-disabled` on items. Not mirrored (rule 7).
- **`data-size` is re-emitted on `ContextMenu.Content`** (Dropdown precedent):
  the panel is portalled away from the state-only root, and the shared
  `dropdown-content` recipe sizes the items from it.
- **Items keep Dropdown's hooks.** `ContextMenu.Item` is `Dropdown.Item`, so it
  carries `tk-dropdown-item` and its attributes; there is no
  `tk-context-menu-item`.

### Header

Header wraps Spar's `Header`, `HeaderNav`, `HeaderNavLink` and
`HeaderMenuToggle`; the bars, brand, actions group and `Header.Action` are
React-enhancement parts. Recorded here per rule 10.

- **Variants on the root:** `data-size` (`small` | `base` | `large`) and
  `data-type` (`basic` | `distributed`, the main-bar layout). Parts read them
  from the root in the recipe; nothing is duplicated onto parts.
- **`data-sticky` (Semantic, presence) on the root** while `sticky` is set. It
  is the root's own pin flag, distinct from Table's `left` | `right`
  `data-sticky` on cells.
- **Spar emits the state, not mirrored (rule 7):** `data-state` (`open` |
  `closed`, the navigation menu) on the root, `Header.Nav` and
  `Header.MenuToggle`; `data-active` (presence) on the current `Header.NavLink`,
  next to `aria-current="page"`.
- **Part variants:** `data-variant` on `Header.Nav` (`basic` | `pill`, link
  style) and on `Header.Action` (`primary` | `info`, its open colour);
  `data-rounded` (presence) on `Header.Action`, Button's meaning.
- **`Header.Action`'s open look keys on its trigger's state** —
  `data-state="open"` / `aria-expanded="true"` / `aria-pressed="true"` set by a
  `Dropdown` / `Popover` trigger or a toggle — so it adds no open attribute of
  its own.

### MegaMenu

MegaMenu wraps Spar's `MegaMenu` (root, list, item, trigger, content, link and a
hover-selecting tab) and Spar `Tabs` for the panel's categories; the panel
layout parts (sidebar, media, body, title, description, grid, group, group
title, card) are React-enhancement. Recorded here per rule 10.

- **Variant on the root:** `data-size` (`small` | `base` | `large`), re-emitted
  on `MegaMenu.Tab` because the tab's padding is its own.
- **Spar emits the state, not mirrored (rule 7):** `data-state` (`open` |
  `closed`) on the root, `MegaMenu.Item`, `MegaMenu.Trigger` and
  `MegaMenu.Content`; `data-orientation` on the root, list and content;
  `data-disabled` on the root, item, trigger and link; `data-active` on the
  current link (with `aria-current="page"`); Tabs' `data-state` (`active` |
  `inactive`) on `MegaMenu.Tab`.
- **Part variants:** `data-variant` (`basic` | `divided` | `light` | `dark` |
  `primary`, Figma's segment / header types — the same list as Calendar's
  `data-header-type`) on `MegaMenu.Sidebar` and `MegaMenu.GroupTitle`;
  `data-placement` (`start` | `end` | `top` | `bottom`) on `MegaMenu.Media`;
  `data-columns` (`1` | `2` | `3`) on `MegaMenu.Grid`.
- **`data-position` (`start` | `end`) on a `MegaMenu.Link` `content` slot**
  tells the icon tile from the end content (a badge); both share one slot name.
- **`data-mega-menu-nav` (presence) is Spar's own marker** for the top-level
  controls the list's arrow keys move between; it is behavior wiring, not a
  styling hook.

### Onboarding

Onboarding wraps Spar's `Tour` parts; the header, icon, body, media, footer,
progress and actions are React-enhancement parts. Recorded here per rule 10.

- **Spar emits the placement, not mirrored (rule 7):** on `Onboarding.Content`
  `data-state="open"`, `data-placement` (`top` | `right` | `bottom` | `left`, or
  `center` for a step with no target, which switches the recipe to the modal
  layout), `data-side` / `data-align` (targeted steps only) and
  `data-reference-hidden` (presence, target scrolled out of view). Timeline's
  `data-placement` is an unrelated root variant.
- **`data-spotlight` (Semantic, presence) on `Onboarding.Overlay`** while the
  active step has a target, so the cutout exists. Spar-emitted.
- **`data-type` on `Onboarding.Content`** (`basic` | `light` | `dark`, the card
  surface) comes from the state-only root through context; the content is
  portalled, so the root has no DOM to carry it.
- **Band types:** `data-header-type` on `Onboarding.Header` and
  `data-footer-type` on `Onboarding.Footer` (`basic` | `divided` | `light` |
  `dark` | `primary`, Dialog's vocabulary). The arrow keys its fill on the
  touching band with `:has()`, so it adds no attribute.
- **Progress:** `data-type` (`text` | `slider` | `dot` | `stepper`) and
  `data-complete` (presence, last step) on the root, Progress's meaning;
  `data-state` (`complete` | `current` | `upcoming`) on each `item` slot of the
  dot and stepper indicators; `data-current` (presence) on the first slider
  `count`.
- **Nav buttons** carry Spar's `data-tour-next` (plus `data-last` on the last
  step), `data-tour-prev` and `data-tour-close`, next to the Takeoff Button's
  own `data-variant` / `data-type` / `data-size`.

### SplitButton

SplitButton joins a react-spar `Button` (the action) and a Spar
`DropdownMenuTrigger` drawn with Button's recipe (the toggle) under a
`role="group"` root, so the halves reuse Button's vocabulary. Recorded here per
rule 10.

- **The root carries the group's variants:** `data-variant`, `data-size`,
  `data-type` (`basic` | `divided` | `relaxed`, the Figma combination type) and
  `data-appearance`. The root uses `data-appearance` because `data-type` is
  already the combination there; the recipe needs both to pick the `basic`
  divider colour and to collapse outlined borders.
- **The halves re-emit Button's hooks:** `data-variant`, `data-type` (the
  appearance, Button's mapping), `data-size`, and on the toggle
  `data-icon-only`. Spar emits `data-disabled` / `data-loading` on the halves
  and `data-state` on the toggle — not mirrored (rule 7). The root's
  `data-disabled` marks a fully disabled group.
- **`data-size` is re-emitted on `SplitButton.Content`** (Dropdown precedent):
  the panel is portalled away from the root, and the shared `dropdown-content`
  recipe sizes the items from it.

### TreeView

TreeView wraps Spar's `Tree`, `TreeItem`, `TreeItemContent`,
`TreeItemIndicator`, `TreeItemCheckbox` and `TreeGroup`; `TreeView.ItemIcon` and
`TreeView.ItemLabel` are React-enhancement parts. Recorded here per rule 10.

- **Variants on the root:** `data-size` (`small` | `base` | `large`) and
  `data-type` (`basic` | `divided` | `light`, Core's container treatment). Parts
  read them from the root through custom properties; nothing is duplicated onto
  items.
- **`data-pointer` (Semantic, presence) on the root** while `showPointer` is
  set: selected rows draw the brand bar at their start edge.
- **Spar emits the item state, not mirrored (rule 7):** on `TreeView.Item`,
  `data-state` (`open` | `closed`, branches only), `data-selected`,
  `data-checked` / `data-indeterminate` (checkable trees), `data-disabled` and
  `data-loading` (children loading); `data-state` on the indicator and the
  group; `data-checked` / `data-indeterminate` / `data-disabled` on the
  checkbox; `data-disabled` on the row and the root.

### AppShell

AppShell is **v2-owned** with no upstream Spar primitive (its drawer is a
Takeoff `Drawer`, whose Spar Dialog vocabulary applies unchanged). Recorded here
per rule 10.

- **Root carries the layout:** `data-layout` (`header` | `sidebar` — which of
  the header and the sidebar runs edge to edge). Chat's attribute name; no
  `data-orientation`, which the Slider recipe reads from any ancestor.
- **No narrow-screen attribute.** The recipe switches on the same media query
  the component subscribes to, so the server render and the first paint agree
  without a flag.
- **`AppShell.SidebarTrigger` re-emits Spar Dialog trigger state:** `data-state`
  (`open` | `closed`) with `aria-expanded`.

### Splitter

Splitter wraps Spar's `Splitter`, `SplitterPanel`, `SplitterHandle`,
`SplitterSeparator` and `SplitterCollapseTrigger`. Recorded here per rule 10.

- **`data-type` (Variant) on the root and every `Splitter.Handle`** (`basic` |
  `divided`, the handle look). Handles repeat it, read from context, so a nested
  splitter keeps its own look under the recipe's child selectors.
- **Spar emits the layout and state, not mirrored (rule 7):** `data-orientation`
  (`horizontal` | `vertical`) on the root and each handle; `data-dragging` and
  `data-disabled` (presence) on handles; `data-collapsed` (presence) on a
  collapsed panel; `data-direction` (`start` | `end`) and `data-action`
  (`collapse` | `expand`) on the collapse buttons.
- **Panel sizes are inline `flex` values** written by Spar, a continuous value
  (Skeleton precedent), so no size attribute is emitted.

### ToggleButtonGroup

The group wraps Spar's `ToggleGroup` and each item is a Spar `Button` toggle, so
state attributes are Spar-owned and not mirrored (rule 7).

- **Spar emits the state:** `data-orientation`, `data-multiple` and
  `data-disabled` on the group; `aria-pressed`, `data-pressed` and
  `data-disabled` on each item. The recipe keys the pressed appearance on
  `[aria-pressed='true']`.
- **The group carries its own visual variants:** `data-type` (`basic` |
  `divided` | `light` — Core's group vocabulary), `data-size` and `data-rounded`
  (presence). The rounded radius reaches items through a descendant selector.
- **Items re-emit the cascaded visuals:** `data-size`, `data-variant` and
  `data-type` (the `appearance`, Button's mapping) are written on every item
  from the group context, so an item override wins without an ancestor lookup
  (Radio / Accordion precedent). `data-icon-only` (presence) is Button's.

### Upload

Upload is **v2-owned** with no upstream Spar primitive, so its vocabulary is
wrapper-emitted. Recorded here per rule 10.

- **`data-status` (State) lives on the item, not the root.** Status is per-file
  and consumer-driven (`UploadFile.status`), so each `.tk-upload-item` carries
  its own — there is no meaningful root-level upload status to mirror.
- **The dropzone owns `data-drag-state`** (`accept` | `reject`), resolved by
  matching the dragged payload against `accept`. It sits on the drop target
  rather than the root because the affordance it drives is the dropzone's
  border, and only a composed dropzone can be dragged over at all.
