# Component Authoring Contract

This document defines **how `@takeoff-ui/react-spar` components are designed and
reviewed**. It is the single source of truth for layer responsibilities, the
upstream-first rule, the no-adapter-hook rule, the public compound parts policy,
and the merge gate.

The package is not a second design system. It is a React wrapper layer for
Takeoff components built on top of Spar primitives.

## Document scope

This contract is **layer-policy, not implementation detail**. It governs what
each layer owns, what wrappers may and may not do, and which rules block a
merge.

Implementation specifics — file layout, naming conventions, slot vocabulary, the
`composeRootAttrs` / `useSlots` API, testing stack, docs demos mechanics — live
in the package-local
[Coding Standards](../packages/react-spar/docs/coding-standards.md). If a rule
appears in both documents, **this one wins**.

## Shared component lists are generated

A component PR edits only files that belong to that component. The lists every
component appears in are written by `pnpm gen` (`tools/registry/` and
`tools/generate-agent-instructions.mjs`) and verified in CI by `pnpm gen:check`:

- `packages/react-spar/src/components/index.ts` and `src/slot-registry.ts` —
  from the component folders and each
  `export const <Part>Base = createComponentBase(…)` in `base.ts`;
- `packages/spar/src/components/index.ts` and the `exports` / `typesVersions`
  sub-paths of `packages/spar/package.json` — from the Spar component folders;
- `apps/docs/sidebars.components.ts` — from `apps/docs/docs/components/*.mdx`;
- the component tables in `apps/docs/docs/components/index.md` and
  `.agents/skills/takeoff-ui/references/components-index.md`, and the component
  map in `.agents/skills/takeoff-ui/SKILL.md` — from each component's
  `component.json` (`category`, `summary`, optional `skillHint`);
- the contract index below and in `data-attribute-vocabulary.md` — from
  `docs/contracts/*.md`.
- `packages/tokens/styles/_recipes.scss` — one `@use` and one
  `@include <recipe>.styles` per `styles/recipes/_<recipe>.scss`. A recipe emits
  its own classes from `@mixin styles`. Output order is the cascade order:
  recipes that carry `/// Cascade position: <n>.` come first, in that order (it
  preserves the order of the former hand-written `_index.scss`), then the rest
  by name. A new recipe leaves the position out, so it lands after the
  components it composes; give it one only if it must precede another recipe.

Do not edit those files (or the marked blocks) by hand. On a merge conflict in
one, take either side and re-run `pnpm gen`.

## Layer responsibilities

Four layers, in dependency order: Takeoff Core → Spar → react-spar → React. Each
layer owns a disjoint slice of the contract. A wrapper that reaches into another
layer's slice is a contract violation.

### Takeoff Core owns product vocabulary

Takeoff Core defines product-facing names and the visual language. React Spar
preserves this vocabulary unless there is a strong React-specific reason not to.

Canonical names that React Spar must preserve:

```txt
variant   type   size   mode
visible   multiple
invalid   loading   clearable
```

**Approved exceptions:**

- **Accordion behavior**: React Spar uses the cleaner primitive `value` /
  `defaultValue` / `onValueChange` API and `Accordion.Item value` instead of
  Core's `activeIndex` and item-key names.
- **Accordion indicator**: Core's `arrowPosition` / `expandIcon` /
  `collapseIcon` / `hideArrows` are dropped in favor of the opt-in
  `<Accordion.Indicator>` compound, which carries its own children (incl. a
  `({ isOpen }) => ReactNode` render-prop) and is positioned by placement.
- **Icon slots**: Core's `startIcon` / `endIcon` (Button) collapse into the
  generic `startContent` / `endContent` slot vocabulary (also used by
  `Accordion.Trigger.startContent`). Input keeps explicit `Input.LeadingIcon` /
  `Input.TrailingIcon` compound parts because its anatomy also includes text
  affixes and action buttons.
- **Input modes as composition**: Core's Input `mode` (`text` / `password` /
  `counter` / `number` / `chips`) and the `clearable` / `loading` / `visible`
  flags are **not** props on the React Spar compound. The compound is
  **mode-less**: each capability is expressed by composing parts —
  `Input.ClearButton` (clearable), `Input.Spinner` (loading),
  `Input.RevealButton` (password visible), `Input.Stepper` / `Input.Decrement` /
  `Input.Increment` (number), the same buttons placed flanking the field
  (counter), and `Input.Chips` / `Input.Chip` (chips). Rationale: Spar's Input
  is a scalar headless primitive with no `mode`; composition keeps the wrapper
  thin and the anatomy explicit. The number stepper and chips have their own
  contracts below.

New exceptions require an explicit decision in the component contract.

### Spar owns behavior

Spar owns:

- controlled/uncontrolled state reconciliation
- keyboard behavior
- focus management
- ARIA wiring
- item registration
- open/closed logic
- disabled/readOnly semantics

If Spar behavior or API is wrong, **fix Spar first**. Do not hide the problem
inside a react-spar adapter hook.

### When the wrapper may own behavior

"Spar owns behavior" is the default, not an absolute. The wrapper may own
behavior only in the cases below. Each one must be recorded in the component's
contract, `docs/contracts/<component>.md` (the `Behavior owner` row), and in
`base.ts` with `@archetype react-enhancement` (see the composition archetypes in
`packages/react-spar/docs/coding-standards.md`).

| Case                   | When it applies                                                                                                                                              | Components today                                        |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------- |
| No behavior            | Pure markup and styling hooks: no state, keyboard, focus or ARIA beyond native semantics.                                                                    | Badge, Divider, Skeleton, Spinner, Timeline, EmptyState |
| Third-party engine     | A library owns the behavior and its types are part of the public API (`Pick<LibraryProps, …>`). Moving it into Spar would change that API, so it stays here. | Calendar (react-day-picker), Table (TanStack Table)     |
| Domain state           | The state is product-specific and is not a reusable headless pattern. Spar ships no domain data or domain logic.                                             | Chat, Upload, TimePicker, ColorPicker, AppShell         |
| State bridge over Spar | Spar owns the interaction (e.g. the mask engine); the wrapper only converts values or holds controlled state with a real React reason.                       | PhoneInput, CurrencyInput, Input.Chips                  |
| Single control         | One focusable control's activation keys (Enter / Space, Delete / Backspace), with no compound state or registry.                                             | Chip                                                    |
| Pending upstream       | A reusable headless pattern that belongs in Spar but has no primitive yet. Allowed only until the primitive lands; then the parts migrate to Inherited.      | None today (Stepper and Slider moved to Spar)           |

Rules:

- A new component that falls in none of these cases needs a Spar primitive first
  (upstream-first rule).
- "Pending upstream" is temporary. When the Spar primitive lands, the wrapper
  migrates in the same release, and the migration must keep the wrapper's public
  API (props, exports, events, DOM, `data-*`, ARIA, classes) unchanged.
- Moving behavior into Spar is never a reason for a breaking change in
  `@takeoff-ui/react-spar`. If keeping the public API is not possible, the
  component stays in its current case.
- Wrapper-owned behavior still uses Spar building blocks where they exist (Field
  context, `Popover`, `InputField`, hidden form inputs).
- **Heavy third-party engines ship from a sub-path.** A new component whose
  engine adds more than about 50 kB gzip, or more than about 10 packages to the
  lockfile, or is a specialised engine most apps never render (rich text,
  charts, maps), is exported from `@takeoff-ui/react-spar/<entry>`, not from the
  root entry. The engine is an optional peer dependency (never bundled), the
  manifest sets `"entry"`, and `src/entries/<entry>.ts` re-exports the
  component. Calendar, Table, PhoneInput and CurrencyInput are exempt and stay
  on the root entry. See
  [ADR 0005](./adr/0005-heavy-components-ship-from-sub-paths.md). Editor is the
  first.

### react-spar owns visual wrapping

react-spar owns:

- `tk-*` class names
- `data-*` styling hooks
- Takeoff visual props
- decorative slots
- icon rendering
- public React component anatomy

react-spar should be thin. Visual chrome only — never behavior
re-implementation.

### React owns framework ergonomics

Preserve Takeoff Core product vocabulary, **not** Web Component mechanics.

Map these props directly when Spar supports them: `multiple`, `type`, `mode`,
`size`. See the icon-slot exception above for `startContent` / `endContent`,
`Input.LeadingIcon` / `Input.TrailingIcon`, and `<Accordion.Indicator>`.

Translate framework mechanics into React conventions:

| Web Component            | React                 |
| ------------------------ | --------------------- |
| `tk-active-index-change` | `onValueChange`       |
| initial open value attr  | `defaultValue`        |
| `slot="header"`          | compound subcomponent |
| custom DOM events        | `on*` callback prop   |

Do not expose Web Component-only shortcuts when React has a clearer shape (e.g.
`Accordion.Item active`, `slot="content"`, custom active-index DOM events).

If a mapping is only prop renaming or event renaming, **keep it inline or fix
Spar so the wrapper can pass the prop through**. Do not create an adapter hook
for renaming alone.

## Upstream-first rule

When react-spar would need to translate behavior-heavy props, follow this
decision order:

1. Can **Spar** expose the correct primitive API directly?
2. Can **Spar** support the Takeoff-compatible name as the primary or alias API?
3. Can **react-spar** pass the prop through directly?
4. Only then consider a **tiny pure helper**.
5. Adapter hooks are forbidden by default — see No adapter hook rule below.

### No adapter hook rule

Do not create adapter hooks like `useAccordionAdapter`, `useButtonAdapter`,
`useDialogAdapter`, `useInputAdapter`.

An adapter hook is permitted **only** when there is a real React reason:

- internal state
- effect
- ref
- context
- subscription
- layout measurement
- lifecycle coordination

The following are explicitly **not** reasons to introduce an adapter hook:

- prop renaming or mapping → use inline mapping or fix Spar
- value normalization → use a pure helper
- class name generation → use `composeRootAttrs`
- "the wrapper got long" → break out subcomponents, don't introduce a hook

If a wrapper appears to need a large adapter hook, first ask whether **Spar
should be fixed instead**. The preferred outcome is always: fix Spar → keep
react-spar thin.

Example:

```tsx
// Bad — hides the mapping inside a hook with no React lifecycle reason
const sparProps = useAccordionAdapter(props);
return <SparAccordion {...sparProps} />;

// Good — direct pass-through, behavior owned by Spar
return (
  <SparAccordion
    multiple={multiple}
    value={value}
    defaultValue={defaultValue}
    onValueChange={onValueChange}
  />
);
```

If Spar does not support this shape, the fix is upstream — not a wrapper hook.

## Compound component rule

Expose public compound components **only for meaningful anatomy**.

### Public by default

Compound parts that compose anatomy, own semantics, or anchor a documented slot
are public:

```txt
Accordion.Item   Accordion.Header   Accordion.Trigger   Accordion.Content

Dialog.Trigger   Dialog.Panel    Dialog.Header   Dialog.Title
Dialog.Description   Dialog.Body   Dialog.Footer   Dialog.Close

Field.Label   Field.Description   Field.ErrorMessage

Input.Field   Input.Prefix   Input.Suffix
Input.LeadingIcon   Input.TrailingIcon
Input.ClearButton   Input.RevealButton   Input.Spinner   Input.Strength
Input.Stepper   Input.Decrement   Input.Increment
```

### Internal by default

Decorative ornaments are **internal** unless they meet a justification criterion
below:

```txt
Accordion.Arrow   Button.Spinner   Button.Label wrapper span
Input.ClearIcon glyph   Input.Spinner glyph   Dialog.SignIcon
```

`Input.ClearButton` and `Input.RevealButton` are public because they are
focusable controls with their own accessibility semantics. `Input.Spinner` and
`Input.Strength` are public because the design requires consumers to place these
optional input anatomy parts explicitly.

`Input.Stepper`, `Input.Decrement`, and `Input.Increment` are public for number
inputs because the stepper is meaningful anatomy and the increment/decrement
buttons are focusable controls with their own accessibility labels. The
**counter** look (Core `mode='counter'`) is not a separate part set: it is the
same `Input.Decrement` / `Input.Increment` placed as **direct children flanking
`Input.Field`** (outside `Input.Stepper`). The recipe keys on that placement to
center the value and keep the buttons' brand colour, so no `mode`/`data-counter`
flag is introduced.

`Input.Chips` and `Input.Chip` are public for chips inputs: `Input.Chips` owns
the tag array (a focusable region with its own state) and `Input.Chip` is a
removable token whose remove control is a focusable, labelled button.

### Justification for promoting a decorative part to public

A decorative part may become public **only** if at least one of these is true:

1. Consumers must place it manually for the anatomy to render correctly.
2. It owns accessibility semantics (focus target, labelling).
3. It has independent behavior (its own controlled state, event surface).
4. It is a public Takeoff Core slot that consumers expect to compose.
5. Product or design explicitly requires manual anatomy control.

"Some consumer might want to customize it" is **not** a justification — that is
what `slotProps`, `classNames`, and theme overrides are for. Promoting a
decorative part is a contract change and must be approved in the component
contract before implementation.

### Component contracts

Each component's contract — the decisions this document's rules leave open, plus
its data-attribute decisions — lives in its own file,
`docs/contracts/<component>.md`, so parallel component PRs never edit the same
section. Start a new one from an existing file (e.g.
[`contracts/meter-group.md`](./contracts/meter-group.md)).

<!-- BEGIN GENERATED CONTRACT INDEX -->

<!-- Generated by tools/registry/generate-registry.mjs. Do not edit by hand: run `pnpm gen:registry`. -->

<!-- prettier-ignore-start -->

- [Accordion](contracts/accordion.md)
- [Anchor](contracts/anchor.md)
- [AppShell](contracts/app-shell.md)
- [Avatar](contracts/avatar.md)
- [Calendar](contracts/calendar.md)
- [Carousel](contracts/carousel.md)
- [Chat](contracts/chat.md)
- [ColorPicker](contracts/color-picker.md)
- [ContextMenu](contracts/context-menu.md)
- [CurrencyInput](contracts/currency-input.md)
- [Description](contracts/description.md)
- [Divider](contracts/divider.md)
- [Editor](contracts/editor.md)
- [EmptyState](contracts/empty-state.md)
- [FlightLoader](contracts/flight-loader.md)
- [GlobeSpinner](contracts/globe-spinner.md)
- [Header](contracts/header.md)
- [Input](contracts/input.md)
- [Listbox](contracts/listbox.md)
- [MegaMenu](contracts/mega-menu.md)
- [MeterGroup](contracts/meter-group.md)
- [Onboarding](contracts/onboarding.md)
- [OtpInput](contracts/otp-input.md)
- [Pagination](contracts/pagination.md)
- [PhoneInput](contracts/phone-input.md)
- [Popconfirm](contracts/popconfirm.md)
- [Progress](contracts/progress.md)
- [Radio](contracts/radio.md)
- [Rating](contracts/rating.md)
- [Select](contracts/select.md)
- [Sidebar](contracts/sidebar.md)
- [Sign](contracts/sign.md)
- [Skeleton](contracts/skeleton.md)
- [Slider](contracts/slider.md)
- [SplitButton](contracts/split-button.md)
- [Splitter](contracts/splitter.md)
- [Stepper](contracts/stepper.md)
- [Table](contracts/table.md)
- [TimePicker](contracts/time-picker.md)
- [Timeline](contracts/timeline.md)
- [ToggleButtonGroup](contracts/toggle-button-group.md)
- [TreeView](contracts/tree-view.md)
- [Upload](contracts/upload.md)

<!-- prettier-ignore-end -->

<!-- END GENERATED CONTRACT INDEX -->

## Public type boundary

Public component types must **not** extend full Spar prop types directly.

Use `Pick<SparFooProps, ...>` to selectively inherit Spar props that this layer
intentionally exposes. This keeps the API surface explicit while staying in sync
with Spar's type definitions.

```ts
// Bad — leaks every Spar prop into the public API
type AccordionProps = SparAccordionProps & AccordionOwnProps;

// Bad — manually duplicates Spar's type definitions
interface TooltipProps {
  open?: boolean; // duplicated from Spar
  onOpenChange?: (open: boolean) => void; // duplicated from Spar
}

// Good — explicit, intentional surface, DRY with Spar
interface TooltipProps extends Pick<
  SparTooltipProps,
  'open' | 'defaultOpen' | 'onOpenChange' | 'delay' | 'hideDelay' | 'disabled'
> {
  children?: ReactNode;
}
```

The wrapper is a public contract. `Pick` ensures only chosen props are exposed
while keeping type definitions in sync with Spar — if a Spar prop type changes,
the wrapper inherits it automatically.

### Intent comment above every `Pick<>`

Every `Pick<SparFooProps, ...>` clause must be preceded by a short comment
explaining **why these props and not others**. This is the rationale that used
to live in the now-removed `sparBehaviorProps` config; without it, future
readers cannot tell whether an unlisted Spar prop was forgotten or excluded on
purpose. Keep the comment to 1–3 lines.

```ts
// Good — intent is captured in code
interface DrawerProps
  // Dialog root identity, controlled state, and trigger disable. Other Spar
  // Dialog root props (e.g. `modal`) are intentionally not exposed — the
  // Drawer's modality is part of its visual contract, not a consumer knob.
  extends Pick<
    SparDialogProps,
    'id' | 'open' | 'defaultOpen' | 'onOpenChange' | 'disabled'
  > {}
```

Naming the **excluded** props (or families of them) is more valuable than
listing the included ones — the type itself already names the included ones.

### Renaming follows Spar

When Spar renames a behavior prop (e.g. `pressed` → `isPressed`, or `loading` →
`isLoading`), the wrapper follows verbatim. Do not preserve the old name as a
wrapper-local alias, and do not coin a wrapper-local synonym ("`loading` here,
`isLoading` there"). Pre-release, this is a silent change; post-release, it
requires a migration note.

### Polymorphism: `as` prop, no `asChild`

Every wrapper Props type that renders DOM must be **polymorphic** via Spar's
`PolymorphicProps<TDefault, T, OwnProps>`. The wrapper preserves Spar's `as`
prop and the polymorphic generic; consumers can render
`<Accordion as="section">`, `<Button as="a" href="...">`, etc.

```ts
import type { PolymorphicProps } from '@turkish-technology/spar';

interface AccordionOwnProps {
  type?: AccordionType;
  classNames?: ClassNamesMap<AccordionSlot>;
  slotProps?: SlotPropsMap<AccordionSlot>;
}

export type AccordionProps<T extends ElementType = 'div'> = PolymorphicProps<
  'div',
  T,
  AccordionOwnProps &
    // Spar Accordion root state & a11y surface. Visual concerns are in
    // AccordionOwnProps above, not picked.
    Pick<
      SparAccordionProps,
      | 'multiple'
      | 'value'
      | 'defaultValue'
      | 'onValueChange'
      | 'collapsible'
      | 'disabled'
      | 'orientation'
    >
>;
```

The wrapper component itself is generic:

```ts
export const Accordion = <T extends ElementType = 'div'>(props: AccordionProps<T>) => {
  // Cast to default-element shape for internal destructuring; the `as` prop
  // flows through `...sparProps` and the consumer's `T` is preserved at the
  // call site via the prop type.
  const { ... } = props as AccordionProps<'div'>;
  // ...
};
```

`asChild` is **not** supported because Spar does not implement it. If a consumer
needs `asChild` semantics, fix Spar first (upstream-first rule), then expose it
through the wrapper.

State-only roots that render no DOM (e.g. `Tooltip`, `Drawer` root) are exempt
from polymorphism — they accept no `as`, no native HTML props, and **no styling
layers** (`className`, `classNames`, `slotProps`). There is no rendered element
to receive any of these, so adding them is a silent contract bug: the values are
swallowed by the underlying state-only Spar primitive and never reach the DOM.
State-driven styling hooks (`data-placement`, `data-disabled`, …) belong on the
child DOM-rendering parts (`Drawer.Panel`, `Tooltip.Content`, …) where they
actually have a DOM target.

State-only roots also skip `composeRootAttrs`. Read theme `defaultProps`
directly and register the root with `StateOnlyComponentThemeConfig` (which
exposes only `defaultProps`):

```ts
declare module '@takeoff-ui/react-spar' {
  interface ComponentThemeRegistry {
    Drawer: StateOnlyComponentThemeConfig<DrawerProps>;
  }
}

export const Drawer = (props: DrawerProps) => {
  const theme = useComponentTheme('Drawer');
  const merged = { ...theme?.defaultProps, ...props };
  const { placement = 'right', children, ...sparProps } = merged;
  return (
    <DrawerProvider value={{ placement }}>
      <SparDialog {...sparProps}>{children}</SparDialog>
    </DrawerProvider>
  );
};
```

### Render-prop children where Spar provides them

When a Spar trigger/close component accepts function-as-children for state
access (e.g. `DialogTrigger`, `DialogClose`, `CollapsibleTrigger`), the wrapper
picks `children` from the Spar type so the function form flows through:

```ts
export type DrawerTriggerProps<T extends ElementType = 'button'> =
  PolymorphicProps<
    'button',
    T,
    DrawerTriggerOwnProps &
      // Trigger surface from Spar. `children` is picked so it accepts both
      // ReactNode and the render-prop function form for accessing open/close
      // state without a separate hook.
      Pick<SparDialogTriggerProps, 'children'>
  >;
```

Render-prop children are **not** exposed on wrapper subcomponents whose visual
chrome (icon, arrow, title-wrap) is invariant — exposing a function child there
would conflict with the wrapper-owned anatomy. Example: `AccordionTrigger` does
**not** expose render-prop children because the wrapper always renders arrow +
icon + title around the consumer's content.

### Standard HTML omit set

`@takeoff-ui/react-spar` exports a `TakeoffSlotOverrides` constant
(`'classNames' | 'slotProps'`) and a `TakeoffHTMLProps<T>` alias that applies
it. Use `TakeoffHTMLProps<T>` for **non-polymorphic** wrappers (rare). For
polymorphic wrappers (the default), `PolymorphicProps` already omits these keys
automatically via `keyof Props`, provided `classNames` and `slotProps` are
declared in the OwnProps interface — which is the required pattern.

For naming, slot vocabulary, callback conventions, and the `composeRootAttrs` /
`useSlots` API, see
[Coding Standards](../packages/react-spar/docs/coding-standards.md).

## Text direction (RTL)

Components follow the text direction of the page. Arabic is the language this
was built and reviewed for; the docs site has an RTL switch in its top bar, and
the consumer-facing rules are in `apps/docs/docs/foundations/right-to-left.md`.
Number systems and calendars for Persian and Urdu have not been reviewed.

How direction is supplied:

- The app sets `dir` on `TakeoffSparProvider` (it writes `<html dir>`) or sets
  `<html dir>` itself. A `dir` attribute on any ancestor also works.
- Components take no `dir` prop. Calendar is the one exception: it had one
  before this rule, and it falls back to the provider and then the page.
- Floating content that is portalled out of a local `dir` container gets the
  anchor's direction from `useFloating`. Dialog, Drawer and Toast have no anchor
  and follow the document.

Rules for component code:

- Use logical CSS properties (`margin-inline-start`, `padding-inline-end`,
  `inset-inline-start`, `border-start-start-radius`, `text-align: start`) for
  anything that describes a start or end edge.
- A transform is always physical. When a rule offsets an element with a
  transform, mirror it under `:dir(rtl)` (Switch thumb, Slider thumb), or keep
  the offset physical too when the intent is centring: `left: 50%` with
  `translateX(-50%)`, never `inset-inline-start: 50%`.
- In JS, read the direction with `isRtl(element)` from Spar's `utils`, and map
  horizontal arrow keys with `toLtrArrowKey(event.key, event.currentTarget)`
  before comparing them. Do not read `getBoundingClientRect().left` as a start
  edge without checking the direction.
- Built-in icons that mean "next", "previous", "back" or "expand" mirror under
  `:dir(rtl)` with `transform: scaleX(-1)` on the `svg`. Icons without a
  direction (check, close, search) do not.
- A prop value that names a side keeps its meaning: `left` and `right` are
  physical in every direction. Offer `start` / `end` next to them when the side
  should follow the direction (Drawer `placement`, Table `sticky`).
- Content that reads left to right in every language stays that way with
  `direction: ltr`: one-time codes, hour and minute, phone dial codes.
- Test direction-dependent behaviour inside `<div dir="rtl">`; jsdom resolves
  the inherited direction.

Changing how an existing component looks or behaves in left-to-right layouts is
out of scope for RTL work and needs its own decision.

## User-facing strings

New components make every visible string and accessible name customizable, with
the English default in the component's `defaults.ts`. A component with a few
strings takes flat `*Label` props (as Upload does). A component with many takes
one `labels?: Partial<…Labels>` object instead (Table), merged per key over
provider `defaultProps` with `resolveLabels` from `src/utils` (memoized), so a
whole translation fits one JSON entry. Dynamic strings are `{placeholder}`
templates, never functions. Document what an empty string means: Table treats it
as "use the default" so no control loses its name, while Upload uses it to hide
a visible status line. Older components (Stepper, Toast, Input sub-buttons)
predate this and do not all follow it yet.

## Review checklist

A component is not ready to merge unless:

- [ ] Spar behavior is correct upstream — no behavior re-implemented in the
      wrapper
- [ ] react-spar does not hide a Spar behavior problem inside an adapter or
      helper
- [ ] No adapter hook was introduced, or the React lifecycle/state/ref/effect
      reason is documented and approved
- [ ] Public API preserves Takeoff Core vocabulary
- [ ] React callbacks use React `on*` naming, not Web Component event names
- [ ] Public types do not extend full Spar prop types
- [ ] DOM-rendering wrappers are polymorphic via
      `PolymorphicProps<TDefault, T, OwnProps>`; `classNames`/`slotProps` are
      declared in OwnProps
- [ ] Render-prop children are picked from Spar where Spar provides them,
      **except** on wrappers with invariant visual chrome
- [ ] Decorative compound parts are internal unless a justification criterion is
      met and recorded
- [ ] Composition archetype (Inherited / React-enhancement / Bypass) is
      classified for every compound part — see
      [Coding Standards → Composition archetypes](../packages/react-spar/docs/coding-standards.md#composition-archetypes)
- [ ] Tests cover controlled and uncontrolled usage
- [ ] Tests cover callback payload shape
- [ ] Tests cover documented styling hooks (`data-*`, `tk-*`)
- [ ] Tests cover the accessibility happy path (`axe`)
- [ ] Visible strings and accessible names are customizable, with English
      defaults in `defaults.ts` (see
      [User-facing strings](#user-facing-strings))
