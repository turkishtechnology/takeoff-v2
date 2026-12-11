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
/ `useSlots`). They follow the same rules but live at different layers.

| Attribute    | Layer                                                                | Purpose                                   |
| ------------ | -------------------------------------------------------------------- | ----------------------------------------- |
| `data-theme` | [`<TakeoffSparProvider>`](../src/provider.tsx) — written to `<html>` | Active theme name (consumed by token CSS) |

## Component-specific decisions

This section records intentional deviations from the default rules. Each entry
should explain **why** the deviation exists so reviewers do not "fix" it later.

Each component's entry lives under "Data attributes" in its contract,
`docs/contracts/<component>.md` (index below), next to the rest of that
component's decisions.

<!-- BEGIN GENERATED CONTRACT INDEX -->

<!-- Generated by tools/registry/generate-registry.mjs. Do not edit by hand: run `pnpm gen:registry`. -->

<!-- prettier-ignore-start -->

- [Accordion](../../../docs/contracts/accordion.md)
- [Anchor](../../../docs/contracts/anchor.md)
- [AppShell](../../../docs/contracts/app-shell.md)
- [Avatar](../../../docs/contracts/avatar.md)
- [Calendar](../../../docs/contracts/calendar.md)
- [Carousel](../../../docs/contracts/carousel.md)
- [Chat](../../../docs/contracts/chat.md)
- [ColorPicker](../../../docs/contracts/color-picker.md)
- [ContextMenu](../../../docs/contracts/context-menu.md)
- [CurrencyInput](../../../docs/contracts/currency-input.md)
- [Description](../../../docs/contracts/description.md)
- [Divider](../../../docs/contracts/divider.md)
- [Editor](../../../docs/contracts/editor.md)
- [EmptyState](../../../docs/contracts/empty-state.md)
- [FlightLoader](../../../docs/contracts/flight-loader.md)
- [GlobeSpinner](../../../docs/contracts/globe-spinner.md)
- [Header](../../../docs/contracts/header.md)
- [Input](../../../docs/contracts/input.md)
- [Listbox](../../../docs/contracts/listbox.md)
- [MegaMenu](../../../docs/contracts/mega-menu.md)
- [MeterGroup](../../../docs/contracts/meter-group.md)
- [Onboarding](../../../docs/contracts/onboarding.md)
- [OtpInput](../../../docs/contracts/otp-input.md)
- [Pagination](../../../docs/contracts/pagination.md)
- [PhoneInput](../../../docs/contracts/phone-input.md)
- [Popconfirm](../../../docs/contracts/popconfirm.md)
- [Progress](../../../docs/contracts/progress.md)
- [Radio](../../../docs/contracts/radio.md)
- [Rating](../../../docs/contracts/rating.md)
- [Select](../../../docs/contracts/select.md)
- [Sidebar](../../../docs/contracts/sidebar.md)
- [Sign](../../../docs/contracts/sign.md)
- [Skeleton](../../../docs/contracts/skeleton.md)
- [Slider](../../../docs/contracts/slider.md)
- [SplitButton](../../../docs/contracts/split-button.md)
- [Splitter](../../../docs/contracts/splitter.md)
- [Stepper](../../../docs/contracts/stepper.md)
- [Table](../../../docs/contracts/table.md)
- [TimePicker](../../../docs/contracts/time-picker.md)
- [Timeline](../../../docs/contracts/timeline.md)
- [ToggleButtonGroup](../../../docs/contracts/toggle-button-group.md)
- [TreeView](../../../docs/contracts/tree-view.md)
- [Upload](../../../docs/contracts/upload.md)

<!-- prettier-ignore-end -->

<!-- END GENERATED CONTRACT INDEX -->
