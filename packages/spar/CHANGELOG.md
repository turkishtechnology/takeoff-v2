# @turkish-technology/spar

## 0.6.1

### Patch Changes

- [#396](https://github.com/turkishtechnology/takeoff-v2/pull/396)
  [`8f5ecc2`](https://github.com/turkishtechnology/takeoff-v2/commit/8f5ecc20c5736f9699081d23c6512aa4e1dc81de)
  Thanks [@harun-demir](https://github.com/harun-demir)! - License and package
  metadata aligned across all packages: `@turkish-technology/spar` now declares
  Apache-2.0 (its `LICENSE` file already contained the Apache-2.0 text; versions
  published earlier with `"license": "MIT"` stay MIT). `homepage`, `bugs` and
  `author` are now identical in every package.

## 0.6.0

### Minor Changes

- [#380](https://github.com/turkishtechnology/takeoff-v2/pull/380)
  [`eb8920e`](https://github.com/turkishtechnology/takeoff-v2/commit/eb8920e9d0e7f78b4f3b3f3f52147efa7ee5c2ea)
  Thanks [@harun-demir](https://github.com/harun-demir)! - Follow the text
  direction. Horizontal arrow keys swap in a right-to-left context (Tabs, Radio,
  ToggleGroup, Stepper, Tree, Accordion, OtpInput, MegaMenu, Tour), a horizontal
  Slider runs from the right for pointer and keyboard, and floating content
  portalled out of a local `dir` container takes its anchor's direction. Adds
  `isRtl` and `toLtrArrowKey` to `utils`.

- [#364](https://github.com/turkishtechnology/takeoff-v2/pull/364)
  [`a9e568c`](https://github.com/turkishtechnology/takeoff-v2/commit/a9e568c0b9c3dc6cc93c41cc9e6130bcd18d17ea)
  Thanks [@harun-demir](https://github.com/harun-demir)! - Spar now exports
  `useControllableState`, the controlled/uncontrolled hook whose mode is fixed
  on the first render. Spar's Stepper and Slider use it, and React Spar re-uses
  it instead of keeping its own copy. Spar's existing `useControlledState` is
  unchanged; React Spar behavior is unchanged.

- [#362](https://github.com/turkishtechnology/takeoff-v2/pull/362)
  [`64ea2fb`](https://github.com/turkishtechnology/takeoff-v2/commit/64ea2fb7cdd64d936751beb549cfd8eab3199f69)
  Thanks [@harun-demir](https://github.com/harun-demir)! - Spar: add a headless
  `Slider` primitive (`Slider.Root`, `Slider.Track`, `Slider.Thumb`,
  `useSliderContext`, and the `@turkish-technology/spar/slider` subpath). It
  owns the value (single or range), step snapping, the keyboard and pointer
  models, thumb crossing, `Field` wiring and the hidden form inputs.

  React Spar: `Slider` now renders on the Spar primitive. Props, exports,
  events, DOM, `data-*` attributes, ARIA and class names are unchanged.

- [#351](https://github.com/turkishtechnology/takeoff-v2/pull/351)
  [`77a1251`](https://github.com/turkishtechnology/takeoff-v2/commit/77a1251f90d19a1c00df321c89e0437a37b7267b)
  Thanks [@harun-demir](https://github.com/harun-demir)! - Spar: add a headless
  `Stepper` primitive (`Stepper.Root`, `Stepper.Item`, `Stepper.Trigger`,
  `Stepper.Description`, `useStepperContext`, `useStepperItemContext`,
  `useStepperItemIndex`, and the `@turkish-technology/spar/stepper` subpath). It
  owns the active step, linear progression gating, step presses, `aria-current`
  / `aria-disabled` / `aria-describedby`, and arrow-key focus movement between
  steps.

  React Spar: `Stepper` now renders on the Spar primitive. Props, exports,
  events, DOM, `data-*` attributes, ARIA and class names are unchanged.

### Patch Changes

- [#342](https://github.com/turkishtechnology/takeoff-v2/pull/342)
  [`69dfb17`](https://github.com/turkishtechnology/takeoff-v2/commit/69dfb17c5ad52cefe3a453991947de62223dc347)
  Thanks [@harun-demir](https://github.com/harun-demir)! - Add the missing
  `@turkish-technology/spar/avatar` sub-path export. The build already emitted
  `dist/avatar.*`, but `package.json` did not list it, so
  `import { Avatar } from '@turkish-technology/spar/avatar'` failed. Existing
  sub-paths are unchanged; the `exports` and `typesVersions` maps are now
  generated from the component folders.

- [#366](https://github.com/turkishtechnology/takeoff-v2/pull/366)
  [`7b7be71`](https://github.com/turkishtechnology/takeoff-v2/commit/7b7be71cc556c8f92399344d29220f6c1454aecf)
  Thanks [@harun-demir](https://github.com/harun-demir)! - Share one internal
  `useIsomorphicLayoutEffect` hook between Breadcrumb, Sidebar, Select and
  Listbox. No public API or behavior change.

- [#363](https://github.com/turkishtechnology/takeoff-v2/pull/363)
  [`ae9c200`](https://github.com/turkishtechnology/takeoff-v2/commit/ae9c200b8d7e0bd8ddfab783573f5d670b0b53ec)
  Thanks [@harun-demir](https://github.com/harun-demir)! - Build the package
  with tsup instead of rspack. Entry points, file names and exports are
  unchanged.

- [#370](https://github.com/turkishtechnology/takeoff-v2/pull/370)
  [`fadcb40`](https://github.com/turkishtechnology/takeoff-v2/commit/fadcb40ec1d7f6c18b6e16ad082049bd9350843a)
  Thanks [@harun-demir](https://github.com/harun-demir)! - Ship the ESM build as
  one file per source module so bundlers can tree-shake it. Importing only
  `Button` now adds about 2 kB (gzip) instead of about 180 kB. The package
  entry, exports, CommonJS build and type declarations are unchanged.

## 0.5.0

### Minor Changes

- [#324](https://github.com/turkishtechnology/takeoff-v2/pull/324)
  [`b32854e`](https://github.com/turkishtechnology/takeoff-v2/commit/b32854ec8fd935b3f433e89020a3d3908307ec08)
  Thanks [@harun-demir](https://github.com/harun-demir)! - Add `Anchor`, an
  in-page table of contents that follows the scroll position: the link of the
  section in view is highlighted and carries `aria-current="location"`, and a
  press scrolls smoothly to its section.

  - `Anchor.Link` points at a section with a fragment `href`; `disabled`,
    `startContent` / `endContent` for an icon or a count.
  - `Anchor.Group` nests the links of sub-sections, indented and one text step
    smaller; the current-section bar stays on the root track.
  - `size` (`small` / `base` / `large`) and `placement` (`start` / `end`, the
    side of the track and the bar).
  - `offset` sets the activation line (e.g. under a sticky header), `bounds` its
    tolerance, `getContainer` the scroll container, `scrollBehavior` and
    `hashMode` (`push` / `replace` / `none`) the press. `value` / `defaultValue`
    / `onValueChange` report or control the current section.

  `@turkish-technology/spar` adds the headless `Anchor` / `AnchorLink` primitive
  (also at `@turkish-technology/spar/anchor`): the scroll spy, the press
  (scroll, focus, hash), the controlled or uncontrolled current section and
  `useAnchorContext().scrollTo`. `@takeoff-design/tokens` ships the `tk-anchor`
  recipe.

- [#312](https://github.com/turkishtechnology/takeoff-v2/pull/312)
  [`28450ca`](https://github.com/turkishtechnology/takeoff-v2/commit/28450caf4462e6fc5448ace6b0587fcddedec9d4)
  Thanks [@harun-demir](https://github.com/harun-demir)! - Add `Header`, the top
  app bar: a `<header>` banner landmark with the brand, the main navigation,
  search and icon actions.

  - `Header.Bar` is the main row; the optional `Header.TopBar` (dark utility
    row) and `Header.SubBar` (light secondary row) sit above and below it.
  - `Header.Brand`, `Header.Nav` (`variant` `basic` underline / `pill`) and
    `Header.NavLink` (`active` → `aria-current="page"`, `startContent` /
    `endContent`).
  - `Header.Actions` and `Header.Action`, an icon button with an `indicator`
    dot, `rounded` and a `primary` / `info` open colour; it composes as a
    `Dropdown.Trigger` / `Popover.Trigger` via `as`, e.g. for an avatar user
    menu.
  - `size` (`small` / `base` / `large`: 56 / 64 / 72px), `type` (`basic` /
    `distributed`, which centres the bar's middle child) and `sticky`.
  - Below 1248px of header width the main navigation collapses behind
    `Header.MenuToggle` and opens as a panel under the bar. The root publishes
    `--tk-header-bar-height` for layouts.

  `@turkish-technology/spar` adds the headless `Header` / `HeaderNav` /
  `HeaderNavLink` / `HeaderMenuToggle` primitive (also at
  `@turkish-technology/spar/header`): the menu's controlled or uncontrolled open
  state, `aria-expanded` / `aria-controls`, Escape closing the menu and
  returning focus to the toggle, and a link press closing an open menu (router
  links that call `preventDefault()` included). `@takeoff-design/tokens` ships
  the `tk-header` recipe.

- [#320](https://github.com/turkishtechnology/takeoff-v2/pull/320)
  [`a44af65`](https://github.com/turkishtechnology/takeoff-v2/commit/a44af6552c7d2d320b76cf7eb8e7aea41a827075)
  Thanks [@harun-demir](https://github.com/harun-demir)! - Add `Listbox`, a list
  of options that stays on the page.

  - Single or `multiple` selection, controlled (`value` / `onValueChange`) or
    uncontrolled (`defaultValue`); `invalid`, `required` and `disabled` are
    inherited from a surrounding `Field`, and `name` submits the selection.
  - `Listbox.Header` with `Listbox.Subheading`, `Listbox.Title` and trailing
    content such as a `Badge`, and `Listbox.Search`; both take a band `type`
    (`basic`, `divided`, `light`, `dark`, `primary`). The search reports its
    text through `onValueChange`; the app renders the matching items.
  - `Listbox.Item` with `startContent`, `description`, a check while selected,
    `variant` (`neutral`, `info`, `danger`) and `disabled`; `Listbox.Group` /
    `Listbox.GroupLabel` and `Listbox.Separator`.
  - `Listbox.Empty` for an empty list, three item sizes (`small`, `base`,
    `large`) and `labels.search`.

  `@turkish-technology/spar` adds the headless `Listbox` primitive: the WAI-ARIA
  listbox pattern with `aria-activedescendant` focus, single and multiple
  selection, typeahead, ArrowUp / ArrowDown / Home / End movement that skips
  disabled options, labelled groups and form submission.
  `@takeoff-design/tokens` ships the `tk-listbox` recipe.

- [#325](https://github.com/turkishtechnology/takeoff-v2/pull/325)
  [`27506bb`](https://github.com/turkishtechnology/takeoff-v2/commit/27506bb8e6ed2cae675eab3233c060b4b6e49a11)
  Thanks [@harun-demir](https://github.com/harun-demir)! - Add `MegaMenu`, site
  navigation whose top-level items open large panels: grouped links with icons
  and descriptions, a category sidebar, images and promo cards. It follows the
  WAI-ARIA disclosure navigation pattern (hover intent, click or keyboard to
  open, Escape and outside press to close) and drops into `Header.Nav` with no
  Header changes.

- [#327](https://github.com/turkishtechnology/takeoff-v2/pull/327)
  [`812d18d`](https://github.com/turkishtechnology/takeoff-v2/commit/812d18d306d875f7b80108b5e11bb52d0de632cf)
  Thanks [@harun-demir](https://github.com/harun-demir)! - Add `Onboarding`, a
  product tour: step cards that point at parts of the page behind a dimmed
  overlay with a spotlight cutout, or sit centered when a step has no target.

  - `Onboarding.Step` takes a `target` (CSS selector, element, ref or function),
    `side`, `align`, `sideOffset` and `scrollIntoView`. A step without a target,
    or whose target is missing, uses the centered modal layout.
  - `Onboarding.Overlay` dims the page with a rounded spotlight (`padding`,
    `radius`) and blocks clicks unless `allowTargetInteraction`.
  - The card: `Onboarding.Content`, `Arrow`, `Header` (`headerType`), `Icon`,
    `Title`, `Close`, `Body`, `Media`, `Description`, `Footer` (`footerType`),
    `Actions`, `Prev` and `Next` (Takeoff Buttons; Next becomes Finish on the
    last step). `type` on the root sets the `basic` / `light` / `dark` surface.
  - `Onboarding.Progress` shows the step as `text`, `slider`, `dot` or
    `stepper`.
  - `onOpenChange(open, reason)` reports `finish`, `close`, `escape` or
    `programmatic`; `onFinish`, controlled `active`, Escape, arrow keys, a focus
    trap and focus return are built in. Strings come from `labels`.

  `@turkish-technology/spar` adds the headless `Tour` primitive (also at
  `@turkish-technology/spar/tour`): `Tour`, `TourStep`, `TourOverlay`,
  `TourContent`, `TourTitle`, `TourDescription`, `TourNext`, `TourPrev`,
  `TourClose` and `TourArrow`. `@takeoff-design/tokens` ships the
  `tk-onboarding` recipe.

- [#328](https://github.com/turkishtechnology/takeoff-v2/pull/328)
  [`3b4f0a3`](https://github.com/turkishtechnology/takeoff-v2/commit/3b4f0a396649764bc20eef04aed16eacb808bfb4)
  Thanks [@harun-demir](https://github.com/harun-demir)! - Add `Popconfirm`, a
  small confirmation bubble anchored to the control that starts an action.

  - Spar: new `Popconfirm` primitive (`./popconfirm` subpath) on top of
    `Popover`: a non-modal `alertdialog` labelled by `Popconfirm.Title` and
    described by `Popconfirm.Description`, `Popconfirm.Confirm` /
    `Popconfirm.Cancel` buttons, `onConfirm` / `onCancel`, and an `isPending`
    state while a promise returned by `onConfirm` settles (closes on resolve,
    stays open on reject). `usePopconfirmContext()` exposes the actions.
  - React Spar: `Popconfirm` with `.Trigger`, `.Content` (`variant` `white` /
    `dark` / `info` / `success` / `warning` / `danger`, `side`, `align`),
    `.Icon`, `.Title`, `.Description`, `.Actions`, `.Cancel` / `.Confirm` (small
    Takeoff Buttons, `No` / `Yes` by default, loading while pending) and
    `.Arrow`.
  - Tokens: `_popconfirm.scss` recipe on the `component/popconfirm.json` spacing
    tokens.

- [#311](https://github.com/turkishtechnology/takeoff-v2/pull/311)
  [`374d1ef`](https://github.com/turkishtechnology/takeoff-v2/commit/374d1efbe8308df6f95acd8255f58ee7bdc395b4)
  Thanks [@harun-demir](https://github.com/harun-demir)! - Add `Sidebar`, the
  side navigation of an application shell.

  - `Sidebar.Header` / `Sidebar.Footer` bands with a `type` (`basic`, `divided`,
    `light`, `dark`, `primary`); children may be a function of `{ collapsed }`.
  - `Sidebar.Trigger` collapses the sidebar to an icon rail (`248px` → `80px`,
    overridable through `--tk-sidebar-expanded-width` /
    `--tk-sidebar-collapsed-width`). `collapsed` / `defaultCollapsed` /
    `onCollapsedChange` drive it controlled or uncontrolled.
  - `Sidebar.Search`, a scrolling `Sidebar.Content`, `Sidebar.Group` with a
    `Sidebar.GroupLabel`, and `Sidebar.Item` (a link by default, `as` for a
    router link or a button) with `startContent`, `endContent`, `current` and
    `disabled`.
  - `Sidebar.Submenu` / `Sidebar.SubmenuTrigger` / `Sidebar.SubmenuContent` for
    nested items; on the rail a submenu trigger expands the sidebar and opens
    it.
  - Three item sizes (`small`, `base`, `large`) and `labels` for the landmark
    and trigger names.

  `@turkish-technology/spar` adds the headless `Sidebar` primitive: a `<nav>`
  landmark that owns the collapsed state, a trigger with `aria-expanded` /
  `aria-controls`, labelled groups, items with `aria-current="page"`,
  Collapsible- based submenus, and ArrowUp / ArrowDown / Home / End movement
  between items. `@takeoff-design/tokens` ships the `tk-sidebar` recipe.

- [#319](https://github.com/turkishtechnology/takeoff-v2/pull/319)
  [`2391485`](https://github.com/turkishtechnology/takeoff-v2/commit/239148593ba01d419cb2c02dd81b0002287fba2d)
  Thanks [@harun-demir](https://github.com/harun-demir)! - Add `Splitter`,
  resizable panels separated by drag handles.

  - `Splitter.Panel` and `Splitter.Handle` between each pair; `orientation`
    `horizontal` (side by side, the default) or `vertical` (stacked).
  - `type` `basic` (2px line with a marker) or `divided` (1px line with a pill
    that shows a grip on hover and while dragging).
  - Sizes in percent: `defaultSizes`, or `sizes` / `onSizesChange` controlled.
    Panels take `minSize` / `maxSize`; a `collapsible` panel folds to 0 from a
    drag, the keyboard or the chevron collapse buttons beside the handle, and
    restores its previous size.
  - `disabled` on a handle (or the root) fixes its panels; `labels` names the
    handles and collapse buttons.

  `@turkish-technology/spar` adds the headless `Splitter` / `SplitterPanel` /
  `SplitterHandle` / `SplitterSeparator` / `SplitterCollapseTrigger` primitive
  (also at `@turkish-technology/spar/splitter`): the WAI-ARIA window splitter
  separator, pointer dragging with pointer capture, arrow / Home / End / Enter
  keys (right-to-left aware), min / max limits and collapsing.
  `@takeoff-design/tokens` ships the `tk-splitter` recipe.

- [#326](https://github.com/turkishtechnology/takeoff-v2/pull/326)
  [`021a517`](https://github.com/turkishtechnology/takeoff-v2/commit/021a517c9bb68c8e81913f7ce2a96f8966cf71a9)
  Thanks [@harun-demir](https://github.com/harun-demir)! - Add `TreeView`, a
  hierarchical list following the WAI-ARIA tree pattern.

  - Compose `TreeView.Item` > `TreeView.ItemContent` (`TreeView.ItemIcon`,
    `TreeView.ItemLabel`, an optional `Badge`) and nest children in
    `TreeView.Group`. The expand caret and the checkbox render on their own.
  - Expansion (`expanded` / `defaultExpanded` / `onExpandedChange`), selection
    (`selectionMode` `single` / `multiple` / `none`, `value` / `defaultValue` /
    `onValueChange`) and checkboxes (`checkable`, `checked` / `defaultChecked` /
    `onCheckedChange`, `checkStrategy` `all` / `leaf` / `independent` with
    indeterminate parents).
  - `toggleTrigger` (`item` / `icon`), `disabled` on the tree or an item, and
    lazy loading: an item with `hasChildren` calls `onLoadChildren(value)` when
    expanded and shows a spinner while the returned promise is pending.
  - Keyboard: arrows, Home / End, Enter, Space, `*` and type-ahead; Shift+Arrow
    and Ctrl/Cmd+A in multiple mode.
  - `size` (`small` / `base` / `large`), `type` (`basic` / `divided` / `light`)
    and `showPointer` (the brand bar on selected rows).

  `@turkish-technology/spar` adds the headless `Tree` / `TreeItem` /
  `TreeItemContent` / `TreeItemIndicator` / `TreeItemCheckbox` / `TreeGroup`
  primitive (also at `@turkish-technology/spar/tree`). `@takeoff-design/tokens`
  ships the `tk-tree-view` recipe.

## 0.4.0

### Minor Changes

- [#294](https://github.com/turkishtechnology/takeoff-v2/pull/294)
  [`2a36098`](https://github.com/turkishtechnology/takeoff-v2/commit/2a3609882d4a177fbda37c082f674dd6b0401728)
  Thanks [@harun-demir](https://github.com/harun-demir)! - Add `Avatar`, a
  person's or entity's picture with a fallback. `Avatar.Image` mounts its
  `<img>` only once the picture has loaded, and `Avatar.Fallback` (initials, or
  a person glyph without children) shows while it is missing, loading or broken,
  optionally after `delayMs`.

  - Seven sizes from `xxsmall` (20px) to `xxlarge` (160px), `variant`,
    `appearance` (`filled` / `filledLight`), `rounded`, and `hideShadow`.
  - `name` makes the avatar one `role="img"` named by it.
  - `Avatar.Badge` pins a Takeoff `Badge` (a dot, or a count) to the corner,
    scaled to the avatar.
  - `Avatar.Group` overlaps its avatars, passes `size` / `rounded` down,
    collapses the ones past `max` into a `+N` avatar (`overflowLabel` /
    `overflowAriaLabel`), and has a `compact` pill layout.

  `@turkish-technology/spar` adds the headless `Avatar` / `AvatarImage` /
  `AvatarFallback` primitive that tracks the image loading status
  (`data-status`, `onLoadingStatusChange`). `@takeoff-design/tokens` ships the
  `tk-avatar` recipe.

- [#293](https://github.com/turkishtechnology/takeoff-v2/pull/293)
  [`5aacc48`](https://github.com/turkishtechnology/takeoff-v2/commit/5aacc485bd3cd9fd8f1c7e47defefff0d02776b7)
  Thanks [@harun-demir](https://github.com/harun-demir)! - Add `Carousel` — the
  port of Core `tk-carousel`, following the WAI-ARIA carousel pattern.

  ```tsx
  <Carousel aria-label="Featured destinations" autoplay slidesPerView={1}>
    <Carousel.Viewport>
      <Carousel.Slide>…</Carousel.Slide>
    </Carousel.Viewport>
    <Carousel.Controls />
  </Carousel>
  ```

  - Spar ships a new headless `Carousel` primitive
    (`@turkish-technology/spar/carousel`): index state (`value` / `defaultValue`
    / `onValueChange`), `loop`, `slidesPerView`, `orientation`, arrow-key
    navigation (flipped in RTL), and autoplay that pauses on hover and focus,
    stops from its control, starts stopped under `prefers-reduced-motion` and
    stops on the last page without `loop`. Slides outside the window are
    `inert`.
  - `@takeoff-ui/react-spar` adds the styled parts: `Carousel.Viewport`,
    `Carousel.Slide`, `Carousel.Controls`, `Carousel.PrevTrigger`,
    `Carousel.NextTrigger`, `Carousel.Indicators` and
    `Carousel.AutoplayTrigger`, with `controlsPlacement` (`inside` | `outside`),
    `controlsPosition` (`distributed` | `start` | `end`) and localizable
    `labels`.
  - The tokens package adds the `tk-carousel` recipe; the track moves with CSS
    variables only, without layout measurement.

- [#291](https://github.com/turkishtechnology/takeoff-v2/pull/291)
  [`a298f3c`](https://github.com/turkishtechnology/takeoff-v2/commit/a298f3ca32fd5699b4b2a5ee78e29c9f8d23aa00)
  Thanks [@harun-demir](https://github.com/harun-demir)! - Add `ColorPicker`
  (Core `tk-color-picker`): a typable color field that opens a panel with a
  saturation/brightness area, hue and alpha sliders, typed HEX / RGB / HSL
  channel fields, an eyedropper and preset swatches. Render `ColorPicker.Panel`
  alone for the inline picker; `orientation="horizontal"` is Core's second
  layout. The value is a CSS string in the active `format`, and typed text is
  parsed in any of the three notations.

  ```tsx
  <Field>
    <Field.Label>Brand color</Field.Label>
    <ColorPicker value={color} onValueChange={setColor} format="rgb" />
  </Field>
  ```

  Spar adds `FieldReset`, which ends the surrounding `Field` scope for a
  subtree, so a composite control's own sub-controls do not take the Field's
  label and id.

- [#310](https://github.com/turkishtechnology/takeoff-v2/pull/310)
  [`8562059`](https://github.com/turkishtechnology/takeoff-v2/commit/8562059d221f1d1dfccb0a52c28f041a9cab4735)
  Thanks [@harun-demir](https://github.com/harun-demir)! - Add `ContextMenu`: an
  action menu opened by right-click, a touch or pen press held for 500 ms, or
  Shift+F10 / the ContextMenu key inside an area, and placed at the pointer.
  Pointer opening focuses the panel; keyboard opening highlights the first item;
  closing returns focus to the element that had it. It shares `Dropdown`'s
  keyboard model, items (`ContextMenu.Item` / `.Group` / `.Label` / `.Separator`
  / `.Viewport` are `Dropdown`'s parts) and look, with a `size` scale and a
  `tk-context-menu-content` panel.

  Spar gains the headless `ContextMenu` primitive behind it (also at
  `@turkish-technology/spar/context-menu`), built on `DropdownMenu`'s content
  and items. `DropdownMenu.Content` accepts `sideOffset` (default `8`).

- [#307](https://github.com/turkishtechnology/takeoff-v2/pull/307)
  [`f6c639e`](https://github.com/turkishtechnology/takeoff-v2/commit/f6c639e3e7feace3ad6dbb38d916480c4839dd4d)
  Thanks [@harun-demir](https://github.com/harun-demir)! - Add `OtpInput`: a
  one-time-code field with one box per character. The value is one contiguous
  string; typing fills a box and moves on, Backspace and Delete remove
  characters (later ones shift left), and a paste or an SMS autofill
  (`autocomplete="one-time-code"` on the first box) spreads across the boxes. A
  full-length paste replaces the code. `type` (`numeric` / `alphanumeric` /
  `alphabetic`) filters what is accepted, `obscure` hides the characters,
  `onValueComplete` fires when the last box fills and `name` submits the code
  through a hidden input. Inside a `Field` it takes the label, messages and
  `disabled` / `readOnly` / `invalid` / `required`. `OtpInput.Group` and
  `OtpInput.Separator` split a code into clusters; `size` follows Input's scale.

  Spar gains the headless `OtpInput` / `OtpInputSlot` primitive behind it (also
  at `@turkish-technology/spar/otp-input`).

- [#295](https://github.com/turkishtechnology/takeoff-v2/pull/295)
  [`1ebeced`](https://github.com/turkishtechnology/takeoff-v2/commit/1ebeced5629451b0eb2b0ad6fb38a0f3fbda5ba3)
  Thanks [@harun-demir](https://github.com/harun-demir)! - Add `Pagination` —
  page navigation for lists and search results (Core `tk-pagination`): page and
  item reports, a page range with ellipses, first/previous/next/last buttons, a
  page-size select and a page-jump input, in `outlined`, `text` and `grouped`
  types, a `compact` mode and a `rounded` shape.

  ```tsx
  <Pagination totalItems={240} page={page} onPageChange={setPage} />
  ```

  Without children the root renders the full anatomy; compose `Pagination.Info`
  / `Controls` / `Actions` and their parts to change it. Every string is
  localizable through `labels`.

  Spar gains a headless `Pagination` primitive (`Pagination.Item`, `.First`,
  `.Previous`, `.Next`, `.Last`, `.Ellipsis`, `usePaginationContext` and the
  pure `getPaginationItems`) that owns the page state, the page range and the
  edge-disabled buttons, exported from `@turkish-technology/spar/pagination`.
  `Table`'s built-in pagination now renders through it; its API and output are
  unchanged. The tokens package ships the `.tk-pagination` recipe.

- [#288](https://github.com/turkishtechnology/takeoff-v2/pull/288)
  [`0e66855`](https://github.com/turkishtechnology/takeoff-v2/commit/0e668559437a2c577c5d1ca08298ced20bc38372)
  Thanks [@harun-demir](https://github.com/harun-demir)! - Add `Select.Search` —
  a filter field above a Select's options — and `Select.Empty` for when nothing
  matches.

  ```tsx
  <Select.Content>
    <Select.Search value={query} onValueChange={setQuery} />
    <Select.Viewport>
      {visible.map(item => (
        <Select.Item key={item.value} value={item.value} label={item.label}>
          {item.label}
        </Select.Item>
      ))}
      {visible.length === 0 ? <Select.Empty>No results</Select.Empty> : null}
    </Select.Viewport>
  </Select.Content>
  ```

  The field takes focus when the list opens. Typing edits the query instead of
  running typeahead; arrows, Enter and Escape still drive the list, and the
  highlight moves to the first match when the highlighted option is filtered
  out. The query resets when the list closes. You filter the items yourself.

  With a search present, `Select.Viewport` becomes the listbox and the field the
  combobox, so the items must sit inside a `Select.Viewport`. Selects without a
  search are unchanged.

- [#297](https://github.com/turkishtechnology/takeoff-v2/pull/297)
  [`170026d`](https://github.com/turkishtechnology/takeoff-v2/commit/170026d0bbac857abb48f53c6a27296da1108077)
  Thanks [@harun-demir](https://github.com/harun-demir)! - Add
  `ToggleButtonGroup` (Core `tk-toggle-button-group` + `tk-toggle-button`): a
  row or column of toggle buttons with single or `multiple` selection. The group
  is one tab stop; the arrow keys along `orientation`, Home and End move focus,
  wrap and skip disabled items, and Space / Enter press the focused item. Items
  are `aria-pressed` buttons in a `role="group"`. In single mode a second press
  releases the item (`''`); `deselectable={false}` keeps one pressed. The
  Takeoff look comes from the group `type` (`basic` / `divided` / `light`),
  `rounded`, `size`, and the pressed item's `variant` and `appearance`.

  Spar gains the headless `ToggleGroup` / `ToggleGroupItem` primitive behind it
  (also at `@turkish-technology/spar/toggle-group`), and its `Button` accepts
  `defaultPressed` for an uncontrolled toggle; react-spar's `Button` exposes it
  too.

### Patch Changes

- [#308](https://github.com/turkishtechnology/takeoff-v2/pull/308)
  [`e68630c`](https://github.com/turkishtechnology/takeoff-v2/commit/e68630c789adceef93d0241a7db505de16bef69c)
  Thanks [@harun-demir](https://github.com/harun-demir)! - A dialog with
  `role="alertdialog"` no longer closes on an outside press: an alert dialog
  asks for an explicit answer. `onPointerDownOutside` and `onInteractOutside`
  still fire, and Escape still closes it. In a modal alert dialog the press is
  cancelled, so focus stays inside the panel. Plain `role="dialog"` is
  unchanged. In react-spar this applies to `<Dialog.Panel role="alertdialog">`
  and `<Drawer.Panel role="alertdialog">`; the Dialog docs gain an "Alert
  dialog" recipe.

- [#296](https://github.com/turkishtechnology/takeoff-v2/pull/296)
  [`c4bee5d`](https://github.com/turkishtechnology/takeoff-v2/commit/c4bee5d158f85727528c86173e6fa4da7a900a30)
  Thanks [@harun-demir](https://github.com/harun-demir)! - Add `PhoneInput` — a
  phone number field with a country picker. The number is formatted as the user
  types by libphonenumber-js (`532 123 45 67` in Türkiye), and the value is an
  E.164 string (`+905321234567`).

  ```tsx
  <PhoneInput value={phone} onValueChange={setPhone} locale="tr-TR">
    <PhoneInput.Prefix>
      <PhoneInput.CountrySelect />
    </PhoneInput.Prefix>
    <PhoneInput.Field />
  </PhoneInput>
  ```

  - `PhoneInput.CountrySelect` lists every region by default, named in `locale`,
    opens on a search field (name, ISO code or dial code; case- and
    accent-insensitive), and binds to `country` / `onCountryChange` on the root.
    Picking a country clears the number and focuses the field.
  - `PhoneInput.DialCode` shows the dial code for a fixed country.
  - `onValueChange` also passes `{ national, formatted, isValid, country }`.
  - Typing or pasting `+<code>…` moves the picker to that country.
  - `name` submits the E.164 number through a hidden input.
  - `libphonenumber-js` (MIT, `min` metadata, about 33 KB gzipped) is a new
    dependency of `@takeoff-ui/react-spar`; only bundles that import
    `PhoneInput` include it.

  Spar: a `Select` inside an `Input` row (an affix picker) no longer claims the
  surrounding `Field`'s control ID, label and messages — the row's field owns
  them. It keeps its own IDs and follows the row's `disabled` / `readOnly`.

## 0.3.2

### Patch Changes

- [#273](https://github.com/turkishtechnology/takeoff-v2/pull/273)
  [`0cfccc1`](https://github.com/turkishtechnology/takeoff-v2/commit/0cfccc104ac1d1b0bad39014151fe5732829f064)
  Thanks [@harun-demir](https://github.com/harun-demir)! - Spar is now developed
  and published from the
  [takeoff-v2](https://github.com/turkishtechnology/takeoff-v2/tree/develop/packages/spar)
  repository. The package's `repository` field and its README links point there,
  and the README's LICENSE link works again. No code changes.

## [0.3.1] - 2026-11-05

### Dialog, Popover, DropdownMenu, Select

#### Fixed

- **Nested floating layers no longer dismiss their parent.** Picking an option
  in a `Select`, or pressing inside a `Popover` or `DropdownMenu`, that is
  rendered inside a `DialogContent` (or another layer) closed the parent,
  because nested content is portaled to `document.body` and the outside check
  only looked at the parent's DOM node. An interaction that starts in a layer's
  React subtree, portaled children included, now counts as inside, for pointer
  and focus events alike. This applies to any React portal rendered from inside
  the layer, not only Spar layers: pressing in a toast or a third-party overlay
  rendered from inside `DialogContent` no longer calls `onPointerDownOutside` or
  dismisses the dialog. Genuine outside presses still dismiss, and consumer
  `onPointerDownCapture` / `onFocusCapture` handlers on the content are
  composed, not replaced.

## [0.3.0] - 2026-09-16

### Accordion

#### Fixed

- **Arrow, Home and End keys skip disabled items.** Navigation previously tried
  to focus the disabled trigger and stalled there; it now moves to the next
  enabled trigger, wraps around, and Home/End land on the first/last enabled
  item.
- **Keyboard navigation follows DOM order** and keeps working after an item is
  inserted between existing ones or replaced by another (shared item registry
  fix, also used by Radio, Select and Tabs).

### Breadcrumb

#### Fixed

- **Consumer `onClick` / `onKeyDown` on `Breadcrumb.Link` are composed, not
  replaced.** They run first, and `preventDefault()` skips `onPress` /
  `onNavigate`; Enter calls `onPress` exactly once.
- **Disabled links only block the activation keys.** Enter/Space are prevented;
  every other key still reaches the consumer `onKeyDown`.

### Button

#### Fixed

- **Inert anchors no longer navigate.** While `disabled` or `isLoading`, a
  non-native element cancels the click's default action, and `as='a'`
  additionally drops `href`.

### Checkbox

#### Added

- **`indeterminate` prop.** Layers the mixed state over `checked` /
  `defaultChecked` without owning the value, giving uncontrolled checkboxes a
  first-class way to enter and leave the indeterminate state; a toggle still
  fires `onChange(true)` and advances the internal state underneath.

### Dialog

#### Fixed

- **Render-prop `open()` and `toggle()` no longer bypass `disabled`.** Calling
  them from a disabled `Dialog.Trigger` is a no-op and does not fire
  `onOpenChange`; `close()` remains available.

### DropdownMenu

#### Fixed

- **`onEscapeKeyDown`, `onPointerDownOutside` and `onFocusOutside` now honour
  `event.preventDefault()`.** The Escape handler runs before the menu acts on
  the key and the veto is read from the native event; outside pointer-down and
  outside focus no longer close unconditionally. For modal menus, preventing
  default in `onFocusOutside` skips the focus recapture; for non-modal menus it
  keeps the menu open.

### Popover

#### Fixed

- **`onOpenAutoFocus` can now veto the open-time auto-focus.** The handler
  receives a cancelable event before focus moves into the content;
  `event.preventDefault()` skips the focus move (previously it fired after
  focusing with a non-cancelable event).
- **`onFocusOutside` / `onInteractOutside` can now keep the popover open on the
  focus path.** Native `focusin` is not cancelable, so handlers receive a
  cancelable `focusoutside` `FocusEvent` dispatched on the newly focused
  element; `event.preventDefault()` prevents the close, matching the pointer
  path.
- **`Popover.Trigger` now receives the documented `${id}-trigger` id.** A
  consumer-supplied `id` prop still overrides it.

### Radio

#### Fixed

- **`Radio.Item` renders a `<span role="radio">` by default instead of
  `<label>`.** ARIA in HTML allows no role on `<label>`, so every item failed
  axe's `aria-allowed-role`; the item's text still names the radio and the
  native input stays `aria-hidden`. Selectors such as `label[role="radio"]` need
  updating.
- **The selected value reaches native form data exactly once.** The root's extra
  `<input type="hidden">` was removed; each item's visually hidden
  `<input type="radio">` is the only native representation and still carries
  `required` for native validity.
- **`onChange` fires only when the value actually changes.** Clicking or
  `select()`-ing the already-checked item no longer re-emits the same value.
- **A `readOnly` group no longer changes its value from the keyboard.** Arrow
  keys and Home/End still move focus.
- **`aria-readonly` moved from the items to the radiogroup**, the only role that
  permits it.
- **The group stays reachable when the checked item is disabled.** The first
  enabled item becomes the tab stop.
- **Toggling `disabled` on a middle item keeps the arrow-key order.** Re-enabled
  items resume their DOM position instead of moving to the end.

#### Changed

- **Consumer `onKeyDown` / `onFocus` / `onBlur` on `Radio` and `onClick` /
  `onKeyDown` / `onFocus` on `Radio.Item` are composed with the built-in
  handlers.** The consumer handler runs first; `event.preventDefault()` vetoes
  the built-in navigation or selection.
- **Enter selects the focused item when `selectOnFocus` is `false`**, matching
  the documented Space/Enter behavior.

### Select

#### Fixed

- **`onEscapeKeyDown` can now veto the close.** The handler receives the native
  event, and the close checks that same event's `defaultPrevented` instead of
  the synthetic snapshot.
- **`onCloseAutoFocus` is now called.** Fires when the listbox closes from
  inside (Escape, Enter/Space, Tab, item click) right before focus returns to
  the trigger; `preventDefault()` keeps focus where it is. Not called for
  outside-pointer dismissal, which moves no focus.
- **Initially-open selects receive focus.** With `defaultOpen` or a controlled
  `open` on mount, the listbox is focused after mount so Escape, arrows and
  Enter work without reopening.

#### Changed

- **`Select.Separator` is presentational by default.** Renders
  `role="presentation"` + `aria-hidden="true"` so a `listbox` no longer fails
  `aria-required-children`; pass `role='separator'` to restore separator
  semantics.

### Tabs

#### Fixed

- **`onValueChange` no longer fires on mount.** The automatic first-tab
  selection (uncontrolled, no `value` / `defaultValue`) is derived from the
  first tab in DOM order instead of being written through the change handler, so
  consumers only hear about user-driven changes. It also follows the next first
  tab if the selected one unmounts instead of leaving nothing selected.
- **`onValueChange` only fires when the value actually changes.** Clicking,
  pressing Enter/Space on, or navigating back onto the already selected tab no
  longer re-reports the same value.
- **Enter and Space respect `disabled` on non-button triggers.** In manual
  activation mode a focused disabled `Tabs.Trigger` rendered with `as` (e.g.
  `as='div'`) could still be selected from the keyboard.

### Tooltip

#### Fixed

- **`onEscapeKeyDown` now fires for Escape on the trigger and honours
  `preventDefault`.** The callback never ran while focus was on the trigger and
  the documented veto was ignored; it now runs before the internal close for
  Escape on the trigger, inside the content, or anywhere in the document, and
  `preventDefault()` on the received event keeps the tooltip open.
- **Consumer `onKeyDown` on `Tooltip.Content` is composed with the internal
  Escape handler** instead of replacing it.

#### Changed

- **Removed the unused `onPointerDownOutside`, `onOpenAutoFocus` and
  `onCloseAutoFocus` props from `Tooltip.Content`.** They were never called and
  were forwarded to the DOM, producing unknown-prop warnings (type-level
  breaking change only).

## [0.2.3] - 2026-09-12

### Dialog

#### Fixed

- **`preventDefault()` in `onEscapeKeyDown` now keeps the dialog open.** The
  handler receives the native `KeyboardEvent`, but the close check read the
  React event, which never sees a `preventDefault` made on the native one, so
  the veto was ignored.
- **Closing moves focus back to the element that opened the dialog.**
  `DialogContent` cleared the stored element on close before `Dialog` could read
  it, so `restoreFocus` (on by default) never restored focus.

## [0.2.2] - 2026-09-08

### Input — Masking

#### Added

- **`Input.Field` now accepts a `mask` prop.** A mask can be a shape pattern
  (`blocks`, `delimiter`/`delimiters`, `numericOnly`, `letterOnly`,
  `uppercase`/`lowercase`), a regex pattern (`regex`), one of the built-in
  presets (`{ date: true }`, `{ time: true }`, `{ number: true }`), or a custom
  `MaskResolver` function. Omitting `mask` leaves the field's behaviour
  unchanged.
- **`onValueChange(value, meta)` on `Input.Field`**, fired only while `mask` is
  set. It reports the masked value plus `raw`, `completed` and `iso` metadata,
  and also fires for changes the mask applies itself (delimiter-aware deletes,
  undo) that never surface as a DOM `change` event. Prefer it over `onChange` on
  a masked field.
- **`useMask` hook** exported for building masked inputs outside `Input.Field`,
  along with `UseMaskOptions` / `UseMaskReturn`.
- **Built-in mask factories exported** — `createDateMask`, `createNumberMask`
  and `createTimeMask` — so a preset can be composed, wrapped or extended with
  the same tools userland has.
- **Mask types exported** from the package root: `Mask`, `MaskPattern`,
  `MaskPreset`, `MaskResolver`, `MaskResolverContext`, `MaskResolverResult`,
  `MaskChangeMeta`, and the per-kind option interfaces.

#### Fixed

- Corrected caret mapping, delimiter-aware deletes, IME composition handling and
  regex bounds in the masking engine.
- **`Input.Field` may now set its own `disabled`, `required` and `readOnly`**
  instead of always deferring to the surrounding `Field` context.

## [0.2.1] - 2026-07-14

### DropdownMenu / Select — Scrollable Viewport

#### Added

- **`DropdownMenu.Viewport`** — an optional scrollable wrapper inside
  `DropdownMenu.Content` for long menus.
- **`Select.Viewport`** — the matching scrollable part for `Select.Content`,
  implemented as a pure styling wrapper so both components behave the same.

#### Fixed

- The highlighted item is now kept in view from `DropdownMenu.Content` using
  native `scrollIntoView`.
- Documented `Content`'s `align` default correctly as `'center'`.

## [0.2.0] - 2026-06-24

First stable release of the 0.2 line, promoting the 0.2.0-beta series to the
`latest` dist-tag (previously `latest` was 0.1.4). It bundles all changes since
0.1.4 — the Field primitive and form-control integration, the Accordion rework,
the Select API simplification, and the Label/Field `optional` rename — together
with the new Toast component below.

### Toast — New Component

#### Added

- **New headless `Toast` primitive** for accessible, imperatively-driven
  notifications. `createToaster()` returns a controller that can `update`,
  `dismiss`, `clear`, and wrap a `promise`; the render-prop `<Toaster>`
  component renders the live queue, and the `Toast` namespace (`Toast.Root`,
  `Toast.Title`, `Toast.Description`, `Toast.Action`, `Toast.Close`) composes
  each item. `useToastContext` exposes per-item state.
- Configurable `placement`, `duration`, `maxVisibleToasts`, `overlap` stacking,
  and default toast `type`.
- Available as a tree-shakeable sub-path export:
  `@turkish-technology/spar/toast`, matching the per-component export convention
  used by the rest of the library.

## [0.2.0-beta.2] - 2026-06-17

### Label — `isOptional` Renamed to `optional`

#### Changed

- **`Label`'s `isOptional` prop renamed to `optional`** to drop the redundant
  `is` prefix and align with the other boolean state props (`required`,
  `disabled`, `readOnly`, `invalid`). The emitted `data-optional` attribute is
  unchanged, so styling hooks keep working.

#### Migration

- Replace `<Label isOptional>` with `<Label optional>`.

### Field — `optional` Prop Added

#### Added

- **`Field` root now accepts an `optional` prop**, mirroring the other field
  state props. It propagates through Field context to nested controls and the
  `FieldLabel`, and is exposed via `data-optional` for styling.

## [0.2.0-beta.1] - 2026-05-20

### Select — Initial Render Label Bug Fix

#### Fixed

- The trigger now shows the selected item's `label` on the very first paint when
  `defaultValue` (or controlled `value`) is set. Previously the trigger flashed
  the placeholder until the user opened the dropdown once, because items were
  registered in a regular effect (post-paint) and the root context value did not
  depend on the items map, so consumers never re-rendered after registration.
- Item registration moved from `useEffect` to `useLayoutEffect` (with an SSR
  fallback) so registration commits before paint.
- `items` added to the root context-value `useMemo` dependency list so that
  changes to the registry trigger a re-render of `Select.Trigger`.
- `Select.Item`'s registration effect dependency list narrowed to the stable
  `registerItem` callback (instead of the whole context object) to avoid the
  re-entrant render loop that the above changes would otherwise introduce.

### Select — API Simplification (SelectValue & SelectItemText Removed)

#### Removed

- **`Select.Value` (SelectValue)** — The standalone value-display component has
  been removed. The trigger now computes and renders the selected item's text
  internally.
- **`Select.ItemText` (SelectItemText)** — The item text wrapper component has
  been removed. Its only purpose was to register text for typeahead and value
  display via DOM reading; this is now handled entirely by the `label` prop on
  `Select.Item`.

#### Changed

- **`Select.Trigger`** — Now accepts a `placeholder` prop (shown when no value
  is selected) and renders the selected item's `label` automatically. Supports
  render-prop children with a new `label` field in `SelectTriggerRenderProps`
  for custom display layouts.
- **`Select.Item`** — The `label` prop is now the sole mechanism for registering
  display text used in typeahead filtering and in the trigger's value display.
  Previously this was exposed as `textValue`; it has been renamed to `label` to
  match the native HTML `<option label>` attribute and to read naturally next to
  the item's children.
- **`aria-labelledby` on trigger** — No longer references a value node id (which
  no longer exists). When wrapped in a `Field`, it references the Field label id
  only. Standalone triggers rely on `aria-label` directly.

#### Why

The `SelectValue` and `SelectItemText` sub-components added indirection without
meaningful benefit. `SelectValue` was a passive display node whose content was
already derivable from context; `SelectItemText` existed solely to read DOM text
for typeahead — a concern better served by an explicit `label` prop. Removing
both flattens the component tree, reduces the compound-component surface area,
and makes the API easier to learn:

```tsx
// Before
<Select.Trigger>
  <Select.Value placeholder='Choose…' />
</Select.Trigger>
<Select.Item value='x'>
  <Select.ItemText>Premium</Select.ItemText>
</Select.Item>

// After
<Select.Trigger placeholder='Choose…' />
<Select.Item value='x' label='Premium'>Premium</Select.Item>
```

#### Migration

1. Move the `placeholder` prop from `<Select.Value>` to `<Select.Trigger>`.
2. Remove `<Select.Value>` from inside the trigger.
3. Replace `<Select.ItemText>Text</Select.ItemText>` inside each item with a
   `label='Text'` prop on `<Select.Item>` and render the text as direct
   children.
4. Rename any existing `textValue` props on `<Select.Item>` to `label`. The
   behavior is identical; this rename aligns the API with native HTML
   `<option label>`.
5. If you used render-prop children on Trigger for custom layouts, the render
   props now include `label` (the display text of the selected item) instead of
   `textValue`.
6. If you styled the placeholder/value text via a `Select.Value` selector, move
   those styles to `Select.Trigger`. The trigger now carries
   `[data-placeholder]` when no value is selected, so empty-state styling lives
   on the trigger itself.

## [0.2.0-beta.0] - 2026-05-17

First beta of the 0.2 line. Significant work since 0.1.4 including the Field
primitive, Switch / Radio / Checkbox / Select integration with Field, Accordion
API rework, and form prop standardization. Published under the `beta` dist-tag;
`latest` remains 0.1.4. See git history for the full set of changes.

## [0.0.1] - 2025-10-16

### Added

- Initial release of @turkish-technology/spar
- Headless React components with TypeScript support
- Components:
  - Accordion
  - Breadcrumb
  - Button
  - Checkbox
  - Collapsible
  - DropdownMenu
  - Input
  - Label
  - Popover
  - Radio
  - Select
  - Switch
  - Tabs
  - Tooltip
- Full accessibility (WCAG 2.2 AA) support
- React 19 compatibility
- ESM and CommonJS builds
- TypeScript definitions
- Tree-shakeable exports
