# @takeoff-design/tokens

## 0.12.0

### Minor Changes

- [#425](https://github.com/turkishtechnology/takeoff-v2/pull/425)
  [`7058db7`](https://github.com/turkishtechnology/takeoff-v2/commit/7058db7e90e8ef472e0b089013ced8a2cd926385)
  Thanks [@harun-demir](https://github.com/harun-demir)! - Editor is now a
  compound component, with a customisable toolbar, custom Tiptap extensions and
  new toolbar icons.

  **Breaking (Editor only).** `Editor` gained the parts `Editor.Toolbar`,
  `Editor.Content` and `Editor.Counter`. Used without children it still renders
  the default toolbar and content. The props that only concerned the toolbar
  left the root:

  - `headerType`, `fontFamilies`, `fontSizes`, `defaultFontSize`, `colors`,
    `backgroundColors`, `emojis` are now props of `Editor.Toolbar`.
  - `hideSource` is gone: pass `Editor.Toolbar` a `tools` list without
    `'source'`.
  - `showFullscreen` is gone: list `'fullscreen'` in `tools`, for example
    `tools={[...defaultEditorTools, ['fullscreen']]}`.
  - `showCounter` is gone: render `Editor.Counter` where you want the count. The
    default editor shows it when `maxLength` is set.
  - `data-header-type` moved from the root to the toolbar element. The tokens
    CSS follows, so update `@takeoff-design/tokens` together with react-spar.

  ```tsx
  <Editor value={html} onValueChange={setHtml} maxLength={500}>
    <Editor.Toolbar headerType="dark" tools={[['bold', 'italic'], ['link']]} />
    <Editor.Content>
      <Editor.Counter />
    </Editor.Content>
  </Editor>
  ```

  **New.**

  - `Editor.Toolbar` `tools` chooses which controls are shown and in which order
    (groups of built-in tool names), and accepts custom buttons
    (`{ id, label, icon, onSelect, isActive, isDisabled }`). Leave the part out
    for an editor without a toolbar, or put it after `Editor.Content`.
  - `extensions` adds your own Tiptap extensions after the built-in ones.
  - `onEditorReady` hands out the Tiptap editor instance, for a toolbar rendered
    outside the editor or imperative commands.
  - `defaultEditorTools` is exported, to extend or reorder the default toolbar.
  - The toolbar icons are the Material Icons (Round) glyphs the Figma editor
    header is drawn with, in place of the hand-drawn stand-ins.

  New types: `EditorToolbarProps`, `EditorContentProps`, `EditorCounterProps`,
  `EditorTools`, `EditorToolbarItem`, `EditorToolbarTool`,
  `EditorToolbarCustomItem`, `EditorInstance`, `EditorExtension`. `extensions`,
  custom buttons and `onEditorReady` follow the installed Tiptap major.

## 0.11.0

### Minor Changes

- [#413](https://github.com/turkishtechnology/takeoff-v2/pull/413)
  [`93fa264`](https://github.com/turkishtechnology/takeoff-v2/commit/93fa264f152a8a9a1eb7d2b180d0b073ee1da14a)
  Thanks [@harun-demir](https://github.com/harun-demir)! - Add the `Editor`
  component: a rich text editor (Tiptap) with a formatting toolbar, tables,
  images, links and an HTML source mode. HTML in via `value`, HTML out via
  `onValueChange`. Import it from `@takeoff-ui/react-spar/editor`; Tiptap is an
  optional peer dependency that only apps using the editor install. It also
  edits text and background colour, sub/superscript, indent and table cell
  colour, and offers opt-in iframe embeds (`embedHosts`) and full screen
  (`showFullscreen`). The optional peers are now `@tiptap/extension-subscript`
  and `-superscript` as well.

### Patch Changes

- [#414](https://github.com/turkishtechnology/takeoff-v2/pull/414)
  [`11da28d`](https://github.com/turkishtechnology/takeoff-v2/commit/11da28db1a208047319004ccc697e1194c96dd96)
  Thanks [@harun-demir](https://github.com/harun-demir)! - Declare the TK Text
  and TK Display font files under the family names the tokens use.
  `variables.css` sets `--family-body: 'TK Text'` and
  `--family-title: 'TK DISPLAY'` (from Figma), but `fonts.css` only declared
  `tk-text` and `tk-display`, so the shipped fonts applied only when `fonts.css`
  loaded after `variables.css`. Now they apply in either order. No visible
  change for apps that import `theme.css`; apps that import `variables.css` and
  `fonts.css` separately, in that order or alone, get the TK fonts instead of
  the system fallback.

- [#396](https://github.com/turkishtechnology/takeoff-v2/pull/396)
  [`8f5ecc2`](https://github.com/turkishtechnology/takeoff-v2/commit/8f5ecc20c5736f9699081d23c6512aa4e1dc81de)
  Thanks [@harun-demir](https://github.com/harun-demir)! - License and package
  metadata aligned across all packages: `@turkish-technology/spar` now declares
  Apache-2.0 (its `LICENSE` file already contained the Apache-2.0 text; versions
  published earlier with `"license": "MIT"` stay MIT). `homepage`, `bugs` and
  `author` are now identical in every package.

## 0.10.0

### Minor Changes

- [#379](https://github.com/turkishtechnology/takeoff-v2/pull/379)
  [`82a35d6`](https://github.com/turkishtechnology/takeoff-v2/commit/82a35d611c2efee9d56d4f99d3e5b7b0639bbe4b)
  Thanks [@harun-demir](https://github.com/harun-demir)! - Component styles
  follow the text direction. In a right-to-left page start and end edges swap
  sides (Switch thumb, Slider and Stepper rails, Tabs indicator, Table, Toast
  `*-start` / `*-end`, Chat, Sidebar), the built-in "next", "previous", "back"
  and "expand" icons mirror, and Dialog, Carousel controls and the Chat jump
  button stay centred. Times, one-time codes and phone dial codes keep their
  left-to-right order. Left-to-right output is unchanged. Drawer
  `placement="right"` is now physical in both directions; use the new `end`
  value for a drawer that follows the direction.

- [#372](https://github.com/turkishtechnology/takeoff-v2/pull/372)
  [`0383a4d`](https://github.com/turkishtechnology/takeoff-v2/commit/0383a4d70e848ddf0cfe30ec3e3022878ddfc11a)
  Thanks [@harun-demir](https://github.com/harun-demir)! - Add one CSS file per
  component recipe at `css/components/<name>.css`, plus `css/base.css` with the
  global custom properties the recipes read. Purely additive: `theme.css`,
  `variables.css`, the SCSS outputs, the package exports and import paths are
  unchanged. See the README ("Per-recipe CSS") for load order.

## 0.9.0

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

- [#316](https://github.com/turkishtechnology/takeoff-v2/pull/316)
  [`4a504d1`](https://github.com/turkishtechnology/takeoff-v2/commit/4a504d1a49ad716cd6fc196cbe412b841dccda35)
  Thanks [@harun-demir](https://github.com/harun-demir)! - Add `AppShell`, the
  frame of an application page: it places a `Header`, a `Sidebar` and the main
  content on a grid.

  - `layout`: `header` (the header spans the width, the sidebar sits under it)
    or `sidebar` (the sidebar spans the height, the header sits beside it).
  - The page scrolls; `AppShell.Header` sticks at the top and `AppShell.Sidebar`
    sticks under it, offset by the measured header height
    (`--tk-app-shell-header-height`).
  - Below 905px of viewport width the sidebar opens as a start-edge `Drawer`
    from `AppShell.SidebarTrigger` (`sidebarOpen` / `defaultSidebarOpen` /
    `onSidebarOpenChange`). Escape, the overlay, a link press or widening the
    window closes it.
  - `AppShell.Main` is the `<main>` landmark; a "Skip to main content" link
    jumps to it. Strings are customizable through `labels`.

  `@takeoff-design/tokens` ships the `tk-app-shell` recipe, and `tk-button` no
  longer delays `visibility` in its `transition: all`: a Button inside a closed
  `Drawer` panel was still hidden when the panel opened, so the panel's open
  focus skipped it.

- [#321](https://github.com/turkishtechnology/takeoff-v2/pull/321)
  [`51e73c6`](https://github.com/turkishtechnology/takeoff-v2/commit/51e73c691ed531e41d7c9ad2308c4b05880aa221)
  Thanks [@harun-demir](https://github.com/harun-demir)! - Add `Description`, a
  read-only list of label/value pairs for detail pages, following the Takeoff
  Figma design. It renders a semantic `<dl>`: `Description.Item` groups a
  `Description.Label` (`<dt>`, with an optional leading `icon`) and a
  `Description.Value` (`<dd>`). `type` lines the values up (`aligned`) or puts
  them right after their labels (`unaligned`), `columns` (1–4) flows the items
  into a grid that collapses to one column below 32rem of its own width,
  `orientation` stacks a value under its label (on the root or one item), and
  `separator` sets the text after each label (`:` by default).

  `@takeoff-design/tokens` ships the `tk-description` recipe on the existing
  `description` component tokens.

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

- [#322](https://github.com/turkishtechnology/takeoff-v2/pull/322)
  [`2a10d91`](https://github.com/turkishtechnology/takeoff-v2/commit/2a10d91e8dbdb6a26d6725e32ea5f992674d97f8)
  Thanks [@harun-demir](https://github.com/harun-demir)! - Add `MeterGroup`,
  several values as coloured segments of one rail, following the Takeoff Figma
  design. Pass a `value` array of `{ label, value, color?, icon? }` and compose
  `MeterGroup.Rail` with `MeterGroup.Legend` or `MeterGroup.Cards` before or
  after it; `orientation` (`horizontal` | `vertical`) and `size` (`small` |
  `base` | `large`) set the layout and rail thickness. Each segment is a
  `role="meter"`. `MeterGroup.Legend` and `MeterGroup.LegendItem` also render on
  their own.

  `@takeoff-design/tokens` ships the `tk-meter-group-*` recipe.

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

- [#318](https://github.com/turkishtechnology/takeoff-v2/pull/318)
  [`454ba56`](https://github.com/turkishtechnology/takeoff-v2/commit/454ba56eee039d10d5b106c2f4f872960e344cdc)
  Thanks [@harun-demir](https://github.com/harun-demir)! - Add `Sign`, a compact
  status icon in a coloured box, following the Takeoff Figma design. `variant`
  covers the `info` / `success` / `warning` / `danger` statuses (each with a
  default icon) and twelve palette colours for a custom icon passed as children;
  `appearance` (`filled` | `filledLight` | `light` | `outlined` |
  `outlinedLight`), `size` (`xxsmall` … `xxlarge`, 16–64px) and `rounded` shape
  the box. A sign is decorative by default and becomes `role="img"` when given
  an `aria-label`.

  `@takeoff-design/tokens` ships the `tk-sign` recipe on the existing `sign`
  component tokens.

- [#323](https://github.com/turkishtechnology/takeoff-v2/pull/323)
  [`0ad541b`](https://github.com/turkishtechnology/takeoff-v2/commit/0ad541b2076759487eddef9f6528e2df744bdc8d)
  Thanks [@harun-demir](https://github.com/harun-demir)! - Add `SplitButton`: a
  main action joined to a menu toggle that opens related secondary actions,
  following the Takeoff Design System "Split Button" design.

  - `SplitButton.Action` is a Takeoff `Button` (`startContent` / `endContent`,
    `loading`, `disabled`, `as`); `SplitButton.Trigger` is the icon-only menu
    toggle; `SplitButton.Content` is the menu panel (aligned to the group's
    end). `SplitButton.Item` / `.Group` / `.Label` / `.Separator` / `.Viewport`
    are Dropdown's parts.
  - `variant`, `appearance` (`filled` / `outlined` / `filledLight`), `size`
    (`small` / `base` / `large`) and `type` (`basic` / `divided` / `relaxed`,
    the design's combination types) on the root, shared by both halves.
  - `disabled` on the root disables both halves; `disabled` on the action or the
    toggle disables only that half.
  - `triggerLabel` names the toggle (default "More options"); `open` /
    `defaultOpen` / `onOpenChange`, `modal` and `closeOnSelect` control the
    menu.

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

## 0.8.0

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

- [#289](https://github.com/turkishtechnology/takeoff-v2/pull/289)
  [`87dc2ff`](https://github.com/turkishtechnology/takeoff-v2/commit/87dc2ff542d83585266869c4ca45483740251d49)
  Thanks [@harun-demir](https://github.com/harun-demir)! - Add `CurrencyInput` —
  an amount field with a currency. The amount is grouped as the user types by
  the Input `number` mask, following `locale` (`1.234,56` in tr-TR), and the
  value is a plain `number` (`undefined` when empty).

  ```tsx
  <CurrencyInput value={amount} onValueChange={setAmount} locale="tr-TR">
    <CurrencyInput.Field />
    <CurrencyInput.Suffix>
      <CurrencyInput.CurrencySelect currencies={CURRENCIES} />
    </CurrencyInput.Suffix>
  </CurrencyInput>
  ```

  - `CurrencyInput.CurrencySelect` opens on a search field (code, name or
    symbol; case- and accent-insensitive), shows each currency's icon, symbol
    and name, and binds to `currency` / `onCurrencyChange` on the root.
  - `CurrencyInput.Symbol` shows the locale's symbol for a fixed currency.
  - Fraction digits follow the currency (TRY 2, JPY 0); `decimalScale`,
    `integerScale` and `allowNegative` adjust them.
  - `name` submits the amount canonically (`1234.5`) through a hidden input.

- [#309](https://github.com/turkishtechnology/takeoff-v2/pull/309)
  [`853dfe7`](https://github.com/turkishtechnology/takeoff-v2/commit/853dfe721f44d5a2eefb0cc58d0fbe14a7140469)
  Thanks [@harun-demir](https://github.com/harun-demir)! - Add `EmptyState`, the
  block shown where content is missing — a search with no results, a list with
  nothing in it yet. Compose `EmptyState.Icon`, `EmptyState.Title`,
  `EmptyState.Description` and `EmptyState.Actions`; `type` (`basic` | `light` |
  `divided` | `dark` | `primary`) picks the surface and `size` (`small` |
  `base`) the scale, following the Takeoff Figma design.

  `@takeoff-design/tokens` ships the `tk-empty-state-*` recipe on the existing
  `empty-state` component tokens.

- [#256](https://github.com/turkishtechnology/takeoff-v2/pull/256)
  [`c7f0e5b`](https://github.com/turkishtechnology/takeoff-v2/commit/c7f0e5b5a187ed5bfcee5eeb1355a5e605ffb6cd)
  Thanks [@mhaktan](https://github.com/mhaktan)! - Add two branded loaders.
  `GlobeSpinner` is a circular loader: an accent arc orbits a rotating globe, a
  plane leads it and `GlobeSpinner.Label` rides inside the arc. `FlightLoader`
  is a loading card with a plane taking off from a runway, an indeterminate bar
  and the `FlightLoader.Logo`, `FlightLoader.Tagline` and `FlightLoader.Status`
  parts. Both use `variant` for the accent color, accept
  `--tk-globe-spinner-accent` / `--tk-flight-loader-accent` for off-palette
  colors, keep `Spinner`'s `status` semantics, and slow down (rather than stop)
  under `prefers-reduced-motion`. The tokens package ships the `globe-spinner`
  and `flight-loader` recipes.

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

- [#290](https://github.com/turkishtechnology/takeoff-v2/pull/290)
  [`99db051`](https://github.com/turkishtechnology/takeoff-v2/commit/99db0519d6c1da63e04740a47b9207583a7445af)
  Thanks [@harun-demir](https://github.com/harun-demir)! - Add `Rating` — pick a
  score from a row of stars, hearts, dots or numbered boxes (Core `tk-rating`).
  It is built on Spar's `Radio`, so keyboard, form submission and `Field`
  inheritance come for free; the score is a plain `number`.

  ```tsx
  <Rating
    value={score}
    onValueChange={setScore}
    type="star"
    max={5}
    showValue
  />
  ```

  A fractional `value` (e.g. `3.5`) draws a half fill for display; the hover
  preview is CSS only. The tokens package ships the `.tk-rating` /
  `.tk-rating-item` recipe.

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

- [#287](https://github.com/turkishtechnology/takeoff-v2/pull/287)
  [`751ce4d`](https://github.com/turkishtechnology/takeoff-v2/commit/751ce4dc56054654f29fe0e9272680504e6794e5)
  Thanks [@harun-demir](https://github.com/harun-demir)! - Add `TimePicker` — an
  inline panel for picking a time of day, with two bodies over one value model.

  `columns` stacks each unit as a spinning column. `dial` pairs two large number
  fields with a dial, and picking an hour hands the turn to the minutes. Both
  commit a `Date`, so the picker pairs with `Calendar` and with any form that
  already stores a moment.

  ```tsx
  <TimePicker
    className="tk-timepicker-panel"
    aria-labelledby="timer-heading"
    value={time}
    onValueChange={setTime}
  >
    <TimePicker.Header>
      <h5 id="timer-heading">Timer</h5>
    </TimePicker.Header>
    <TimePicker.Body />
    <TimePicker.Footer>
      <Button onClick={apply}>Continue</Button>
    </TimePicker.Footer>
  </TimePicker>
  ```

  - **`TimePicker.Body` is the picking surface**; the root is a chrome-free
    state owner, so a bare body drops into a `Popover.Content` and the opt-in
    `tk-timepicker-panel` class draws a standalone panel — the split
    `tk-datepicker-panel` already makes. Header and Footer are optional layout
    rows, and the panel ships no trigger: whether a picker commits live or
    behind an Apply button is a per-form answer, so it is composed.
  - **The columns are drawn at the strip scale** — 40px cells with 14px digits,
    every cell in one ink and the selection band alone marking the choice. That
    is the smaller of the two scales the design draws; the 48px/20px one reads
    as oversized in use. Both are reachable either way through the
    `--tk-timepicker-*` palette.
  - **`compact` is the shorter form of either body** — the dial stacks under its
    number fields instead of sitting beside them, and the column body drops the
    spinning columns for those same fields. A column-placed meridiem comes along
    as a two-cell box beside them rather than a third number field.
  - **`size` scales the columns** — `base` is a 40px cell with 14px digits,
    `small` a 32px cell with 12px digits in the recessive ink, for a picker
    sitting beside something else. Two values because the design draws two, the
    same call Calendar makes for its day cell. `columns` only; the dial has one
    drawn scale.
  - **`type` treats the panel** — `basic` | `divided` | `light` | `dark` |
    `primary`. Unlike Calendar's `headerType` the treatment reaches the body,
    not just the header, so the prop is `type`. Every colour in the recipe
    resolves through one `--tk-timepicker-*` palette on the root, which is both
    how a treatment is expressed and the supported way to build one the package
    does not ship.
  - **The product vocabulary is preserved**: `timeFormat` (`12` / `24`),
    `hourStep`, `minuteStep`, `minTime` / `maxTime`. The bounds take a `Date`,
    matching Calendar's `minDate` / `maxDate`, and only their time of day is
    read. `showSeconds` and `secondStep` are new, from the seconds column the
    design defines.
  - **`meridiem` places AM/PM** — `column` (default) gives it a spinning column
    of its own; `toggle` hands it to a composed `TimePicker.Meridiem`, a
    `role="radiogroup"` segmented control the consumer places (typically in the
    header), one tab stop with the arrows moving between the two halves. For
    panels where a fourth column will not fit. The prop decides the form and the
    part decides where, rather than one registering with the other, so the
    layout never waits on an effect.
  - **`isTimeUnavailable` closes individual times inside the bounds** — a lunch
    hour, a booked slot. Asked once per rendered cell with the time that cell
    would commit and the unit being asked about, so a column of hours asks 24
    times rather than resolving 1440 minutes.
  - **`name` / `form` submit the value** through a hidden field carrying `HH:mm`
    (or `HH:mm:ss` with `showSeconds`) — the shape a native
    `<input type="time">` posts. Empty until something is picked, so a
    `required` field is not silently satisfied with midnight.
  - **A coarse unit is judged by whether any finer value it allows is in
    bounds.** Under a 17:30 ceiling the hour 17 stays selectable and picking it
    pulls the minutes down, rather than stranding the column on a value it
    cannot leave. A bound that lands off the step grid is spliced into the
    column that shows it.
  - **Each unit is one tab stop and one `role="spinbutton"`.** The value cells,
    the arrows and the whole dial are pointer affordances — hidden from
    assistive tech, out of the tab order — because every value they offer is
    reachable from the unit they drive.
  - Tokens ship `_timepicker.scss`, built from the Figma `component/timepicker`
    values.

- [#292](https://github.com/turkishtechnology/takeoff-v2/pull/292)
  [`ce73bd5`](https://github.com/turkishtechnology/takeoff-v2/commit/ce73bd585ee08fc669fe4553c8066ef218acffaa)
  Thanks [@harun-demir](https://github.com/harun-demir)! - Add `Timeline`, a
  read-only sequence of events along a horizontal or vertical line (Takeoff Core
  `tk-timeline`). Compose `Timeline.Item` with `Timeline.Title`,
  `Timeline.Description` and `Timeline.Time`; `placement` (`alternate` | `start`
  | `end`) picks the side of the line, and `indicator` swaps the dot for an
  icon.

  `@takeoff-design/tokens` ships the `tk-timeline-*` recipe.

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

## 0.7.0

### Minor Changes

- [#276](https://github.com/turkishtechnology/takeoff-v2/pull/276)
  [`7243e4c`](https://github.com/turkishtechnology/takeoff-v2/commit/7243e4cd6d7de255f38905004a9efaf4d3a2010c)
  Thanks [@harun-demir](https://github.com/harun-demir)! - Tailwind no longer
  gets the `0px` `xs` breakpoint. Tailwind breakpoints are min-width queries, so
  `xs` matched every screen. Its `xs:` variant did nothing, and the `container`
  utility turned it into `max-width: 0px` below 600px, so a `container`
  collapsed to nothing on phones. `container` now starts at the `sm` breakpoint
  (600px), like the other breakpoints.

  The `xs:` variant is no longer generated. Classes that used it now need no
  prefix: `xs:hidden md:block` becomes `hidden md:block`. The `--breakpoint-xs`
  token and CSS variable are unchanged.

## 0.6.0

### Minor Changes

- [#270](https://github.com/turkishtechnology/takeoff-v2/pull/270)
  [`fcdb7fc`](https://github.com/turkishtechnology/takeoff-v2/commit/fcdb7fc9e1425ffe48e6d9b1a7924706ff9663b3)
  Thanks [@harun-demir](https://github.com/harun-demir)! - Add `Chat`, a
  compound messaging component for conversations between people. The root is
  controlled (`messages`, `currentUserId`, `onSend`) and the parts lay it out:
  `Chat.Header`, `Chat.Title`, `Chat.Messages` (a `role="log"` that stays at the
  bottom, offers a "new messages" jump button, adds day dividers and a typing
  line), `Chat.Message`, `Chat.MessageActions`, `Chat.Empty`, `Chat.Composer`,
  and an optional `Chat.ConversationList` / `Chat.Conversation` / `Chat.Thread`
  split layout that collapses to one pane below 640px.

  - Delivery and read receipts: each message's `status` (`sending` / `sent` /
    `delivered` / `read` / `failed`) draws a clock, one tick, or two ticks;
    `onRead` reports incoming messages once they are on screen while the page is
    visible.
  - Editing and deleting within a time window: `onEdit` / `onDelete` with
    `editWindow` / `deleteWindow` (ms), and an Undo period (`undoWindow`) before
    `onDelete` runs. The actions disappear when the window closes, and a right
    click or a touch long press opens a message's menu; ArrowUp in an empty
    composer edits the last message and Escape leaves editing.
  - Pins: `pinnedIds` / `onPinChange` add Pin / Unpin to the menu and a pin mark
    to the message; `Chat.Pinned` is a bar that jumps through the pins.
  - Replies are on by default (`allowReplies={false}` turns them off).
  - Copy: on by default for messages with text (`allowCopy`), with a "Copied"
    note that is also announced; it stays available read-only.
  - Replies: `allowReplies` adds Reply to the message menu, a reply banner to
    the composer and `details.replyTo` to `onSend`; a message's `replyTo` draws
    a quote that follows the original and jumps to it.
  - File attachments: `allowAttachments` on `Chat.Composer` adds an attach
    button, drop and paste; `onSend(text, attachments)` hands over the files.
    Messages show `attachments` (the same entries `Upload` uses) as image
    previews or file rows with upload progress and download.
  - Every string is in `labels` (with `locale` for times), so the whole chat
    translates through the provider.

  `@takeoff-design/tokens` ships the `tk-chat-*` recipe.

- [#259](https://github.com/turkishtechnology/takeoff-v2/pull/259)
  [`4b5e5fc`](https://github.com/turkishtechnology/takeoff-v2/commit/4b5e5fc421c16dc204d98c6b4618f520ed1373fe)
  Thanks [@pinaryalcinduran](https://github.com/pinaryalcinduran)! - Table:
  user-controlled column resizing.

  - New `columnResizing` prop (`true`, or `{ value, defaultValue, onChange }`
    over `{ [columnId]: px }`) puts a drag handle on each header edge. It works
    with a mouse, pen or touch, and with Left/Right arrows (Shift for 50px
    steps). A double-click returns the column to its declared `width`, or fits
    it to its content when it declares none. `onChange` fires once per resize,
    not on every pointer move, so it can be persisted directly.
  - `columnResizing.mode`: `'fit'` (default) keeps the table at its container's
    width as described below; `'expand'` keeps every column's width, so a
    growing column widens the table and its container scrolls, and a shrinking
    one narrows the table and its border (new `TableColumnResizingMode` type;
    the root carries `data-resize-mode`).
  - New column options: `resizable` (default `true`), `minWidth` (default `50`)
    and `maxWidth`.
  - The table keeps its auto layout until the first resize, then switches to
    `table-layout: fixed` (`data-fixed-layout` on the root), so a column can
    shrink below its content. The last unpinned column without a declared
    `width` has no handle and absorbs the leftover width (a fixed-width trailing
    column keeps its width), so the table's own width never changes; a growing
    column takes room from that column first, then from the columns between it
    and that column, each down to the width its content needs first and only
    then on down to its min width (fit-to-content too); each handle sits on the
    edge facing that column (the start edge for a column after it, e.g. a right
    pin), Alt/Ctrl/Meta + arrows are left to the browser, and a press that moves
    less than 3px is a click. Once a table is resized (or opens with stored
    widths), every body cell stays on one line: plain text ends in an ellipsis,
    richer cell content is clipped.
  - Header text is now wrapped in a new `headerLabel` slot
    (`.tk-table-header-label`) on every table, so a narrowed header of a resized
    table ends in an ellipsis.
  - New `resizeHandle` slot, `TableColumnSizing` and `TableColumnResizingConfig`
    types, and the matching `.tk-table-resize-handle` recipe styles in
    `@takeoff-design/tokens`.

### Patch Changes

- [#262](https://github.com/turkishtechnology/takeoff-v2/pull/262)
  [`5617769`](https://github.com/turkishtechnology/takeoff-v2/commit/5617769c320554bec9a9896334f83d9c6313f8ff)
  Thanks [@pinaryalcinduran](https://github.com/pinaryalcinduran)! - Size the
  Checkbox check mark to its icon box. The `@takeoff-icons` 0.5.0 check glyph is
  drawn twice as large, so the old oversized svg (22px / 18px) made the tick
  almost fill the box; it now paints at the same size as before.

- [#262](https://github.com/turkishtechnology/takeoff-v2/pull/262)
  [`d711a18`](https://github.com/turkishtechnology/takeoff-v2/commit/d711a18bc3698f474dca57a25a706e41677a9bb0)
  Thanks [@pinaryalcinduran](https://github.com/pinaryalcinduran)! - Retune icon
  boxes for the larger `@takeoff-icons` 0.5.0 chevrons so the visible glyphs
  stay close to the Figma component designs: Accordion and Select indicators and
  the Breadcrumb separator use a 14px box (16px for large Breadcrumb), and the
  Table pagination arrows a 16px box. The Table sort and filter icons move to
  Figma's 20px box. The small Checkbox check and the xsmall (16px) Stepper icon
  follow the Figma boxes (8px and 12px).

- [#262](https://github.com/turkishtechnology/takeoff-v2/pull/262)
  [`09358e6`](https://github.com/turkishtechnology/takeoff-v2/commit/09358e6bf4175baeb2e544fe7e103bc7ff059cae)
  Thanks [@pinaryalcinduran](https://github.com/pinaryalcinduran)! - Size
  Stepper indicator icons to the Figma icon box (20px in the 32px base
  indicator, scaled per size) instead of filling the whole indicator, so the
  larger `@takeoff-icons` 0.5.0 check no longer touches the indicator ring. This
  applies to every svg in the indicator, so the error icon and custom svg
  indicators shrink accordingly; `<img>` indicators still fill it.

## 0.5.1

### Patch Changes

- [#240](https://github.com/turkishtechnology/takeoff-v2/pull/240)
  [`deaef45`](https://github.com/turkishtechnology/takeoff-v2/commit/deaef45e7e62e78c690013750afddee408140f31)
  Thanks [@harun-demir](https://github.com/harun-demir)! - Resolve the findings
  from the September test-coverage pass (issues
  [#215](https://github.com/turkishtechnology/takeoff-v2/issues/215)–[#227](https://github.com/turkishtechnology/takeoff-v2/issues/227)).

  Behavior fixes:

  - Core: an instance prop passed as an explicit `undefined` no longer wipes a
    provider `defaultProps` value; a theme `className` and `classNames.root` now
    add up instead of one being dropped; disclosure indicators fall back to the
    default chevron for every empty node (`null`, booleans, `''`), not only
    `undefined`.
  - Provider: `data-theme` / `lang` are restored correctly when sibling
    providers unmount in any order, `lang` is removed when the document had
    none, and only the outermost provider writes to `<html>` (nested providers
    scope context only).
  - Accordion: `Accordion.Indicator` keeps `aria-hidden` under `slotProps.root`;
    `Accordion.Header` `level` is typed `1 | 2 | 3 | 4 | 5 | 6`; every part
    raises an `Accordion.<Part>` error outside its root.
  - Popover / Tooltip: `Header` and `Description` honor the polymorphic `as`.
  - Input: read-only or disabled `Input.Chips` ignores Enter/separator; an
    ignored commit (max reached, duplicate) keeps the typed text; clearing typed
    text with no tags no longer fires `onValueChange([])`; removing a tag with
    the keyboard moves focus to a neighbouring tag or the field;
    `Input.RevealButton` accepts a custom `aria-label`; a consumer `disabled` on
    `Increment` / `Decrement` / `RevealButton` is honoured.
  - Chip: Enter/Space on the remove button removes the chip instead of
    activating it; a clickable + removable chip no longer nests the remove
    button inside a `role="button"` node (the action moves to the label slot,
    axe passes); `slotProps.root` `role` / `tabIndex` are honoured; a disabled
    chip is always out of the tab order; a remove click no longer bubbles into
    `onClick`.
  - Button: a disabled or loading `<Button as="a" href>` no longer navigates;
    `data-loading` / `data-disabled` cannot be overridden through `slotProps`.
  - Dropdown / Select: `contentWidth="trigger"` re-measures the trigger's border
    box when the overlay opens.
  - Table: the `select` column-filter preset works inside the filter popover;
    `classNames.filterButton` / `slotProps.filterButton` reach the trigger.
  - Spinner: `role={undefined}` / `aria-label={undefined}` keep the status
    defaults. Field: a boolean `children` no longer paints the description /
    error icon. Checkbox: clearing `indeterminate` from `onChange` in
    uncontrolled mode takes a single click. Drawer, Breadcrumb and Alert parts
    raise a descriptive error outside their root. `Select.Separator` renders as
    a presentational node so the documented anatomy passes axe. Card sub-parts
    use dotted `displayName`s.

  Documentation and types: corrected JSDoc for Popover, Tooltip, Dropdown and
  Radio callbacks whose documented `preventDefault` or handler composition Spar
  does not honour; fixed the Drawer / Dialog `forceMount` default (`true`), the
  Drawer `placement` default, the Toaster `children` type, the Breadcrumb.Item
  data-attribute rows, and the Popover role / modal prose; the slot registry now
  lists every shipped base.

  Breaking type changes: `Tooltip.Content` drops the never-called
  `onPointerDownOutside` / `onOpenAutoFocus` / `onCloseAutoFocus`;
  `Input.Strength` drops the never-rendered `children`; the clickable +
  removable `Chip` carries `role="button"` on `.tk-chip-label` rather than on
  the root.

## 0.5.0

### Minor Changes

- [#206](https://github.com/turkishtechnology/takeoff-v2/pull/206)
  [`f8b94f3`](https://github.com/turkishtechnology/takeoff-v2/commit/f8b94f385b03fbc9d390fbbe6c39da57e0c3a4a9)
  Thanks [@pinaryalcinduran](https://github.com/pinaryalcinduran)! - New
  component: `Calendar`.

  A month grid over `react-day-picker@10`. Spar ships no date primitive, so —
  like `Table` over TanStack — the engine here is third-party and the wrapper
  owns everything visual: a complete `classNames` map replaces the library's
  own, so no `rdp-*` class reaches the DOM and no library stylesheet is
  imported. `data-slot` anchors and `slotProps` reach the engine's internal
  nodes through a `components` override map whose component identities are
  stable, so the grid is not remounted between renders. Date arithmetic,
  selection, keyboard navigation and ARIA stay upstream.

  Its API speaks Takeoff Core's vocabulary rather than the engine's: `mode`
  (`single` | `range` | `multiple`), `minDate` / `maxDate`, `disabledDates`,
  `allowedDates`, `disabledWeekDays`, `firstDayOfWeekIndex` and `size`, each
  mapped to the engine's `Matcher` / navigation props by a pure helper. `value`
  is `Date`-based rather than Core's string: parsing and formatting a
  `dateFormat` grammar in the wrapper would be behavior, not visual wrapping.
  `locale` takes an object from `react-day-picker/locale`, since resolving a
  locale string would mean bundling every locale.

  Day contents can be customized with `renderDay`, which receives the date and
  active modifiers while leaving the engine-owned day-button behavior intact.

  The grid follows a value set from outside it. The engine reads `defaultMonth`
  once and then owns the displayed month, so a preset button, a typed date or a
  value restored from a form would select a day that is off-screen — every
  caller had to hold a second piece of state and keep `setValue` and `setMonth`
  in step. Setting the value is now enough. It is deliberately narrow: a passed
  `month` wins outright (that parent is driving the grid), and only a selection
  landing in a different month than the one on screen moves it, so navigation
  the user performs is never undone.

  ```tsx
  const [date, setDate] = useState<Date>();

  <Calendar value={date} onValueChange={setDate} minDate={new Date()} />;
  ```

  `@takeoff-design/tokens` ships the `tk-calendar-*` recipe. It is built on the
  Figma `datepicker.*` token family — the one that describes a picking grid
  (`-items-*` day cells, `-header-*` month row, `-body-*` grid, `-footer-*`) —
  so day size, cell radius and every inset come from the design system rather
  than from local values. The separate `calendar.*` family is left alone:
  `calendar-activity-*` / `calendar-week-cell-*` belong to the activity
  calendar, which is a different component.

  That family is also why `size` has two values rather than three:
  `datepicker-items-base-size` and `-small-size` are the only grid scales the
  design defines — an input row has a `large`, a month grid does not.

  Controlled-ness is decided by whether `value` is **passed**, not by whether it
  currently holds a date — a picker's controlled value is `undefined` until
  something is picked, so reading the value would make the ordinary
  `const [date, setDate] = useState<Date>()` call site silently uncontrolled and
  drop every parent-driven change after mount (a preset button, a reset, a saved
  value arriving late).

  Cells keep their own size rather than stretching: the grid is exactly as wide
  as its seven columns, each one `datepicker-items-*-size` wide, with the
  exported row gap between rows.

  Day state is read from the attributes the engine already emits, with one
  subtlety the design forced: in range mode the engine marks _every_ day of the
  span `data-selected`, so the filled pill is scoped to the two ends and the
  middle keeps the light band. The band itself is painted on a pseudo-element
  rather than the cell, because `border-radius` is ignored on a table cell under
  `border-collapse: collapse` — the layout the flush-column design needs.

  Two Core header features have no `react-day-picker` counterpart, so the
  wrapper supplies them. `headerType` (`basic` | `divided` | `light` | `primary`
  | `dark`) is Core's `tk-datepicker` header vocabulary: `basic` divides the
  month row from the grid, the rest drop that divider for a boxed surface, and
  the two filled ones flip the label and arrows to white. The header also
  carries Core's second pair of arrows: each pair steps one rung of the board it
  is on — the single ones move a month, or a year on the year board; the double
  ones move a year, or a whole twelve-year page.

  `view` (`day` | `month` | `year`) is Core's view switch: the month and the
  year in the caption are buttons that swap the day grid for a twelve-month or
  twelve-year board. Which board shows is a third controlled pair — `view` +
  `onViewChange`, with `defaultView` for the uncontrolled case, alongside the
  ones for the selection and the displayed month. The boards are the one part of
  the anatomy the engine does not render, so they are wrapper-owned —
  `role="grid"` with one tab stop, arrow-key roving focus, `aria-selected` on
  the current cell, focus moving into a board as it opens and back to the
  trigger once a month is picked. Their accessible names come from the engine's
  own `labels.labelMonthDropdown` / `labelYearDropdown`, so translating the
  calendar translates the boards. Only the body is replaced: the displayed month
  stays the engine's, through `goToMonth`. A `dropdown*` caption keeps the
  engine's `<select>` pair instead of switch buttons and drops the year arrows,
  since the year `<select>` covers them; the boards still work there.

  One consequence worth calling out: since a board can replace the day grid on
  any calendar, the body box is pinned on both — the day grid carries the same
  `min-height` the month/year board does, so a four- or five-week month keeps
  the six-week box instead of making the card shorter. Switching views does not
  resize the card, paging months does not either, and `fixedWeeks` is not needed
  to stop the month-to-month jump.

  The card's width comes from the grid rather than the caption. The caption is
  the month label plus a reserve for the arrows laid over it —
  `nav-button * 2 + h-padding` at each end — so a label wider than what is left
  over stretched the card, which then shrank again on the next arrow. The whole
  card twitched as you paged, and in a popover the panel's edges moved with it.
  A single-month calendar is therefore pinned, the caption takes that width
  instead of setting it (`min-width: 0`, so its `nowrap` label is not its
  automatic minimum), and a label long enough to reach the arrows ellipsizes. A
  `numberOfMonths > 1` row, legitimately wider than one grid, is left alone.

  The card is pinned a little wider than the grid, through its own
  `--tk-calendar-frame-width` (`--tk-calendar-body-width + 24px`, 336px at
  base). The grid cannot absorb that difference itself — its width is divided
  between seven `table-layout: fixed` columns, so widening it would move the day
  cells off their exported size — so the grid keeps `--tk-calendar-body-width`
  and centres inside the frame. Both scales take the same 24px; more would leave
  the grid rattling in the card.

  The navigation is sized on its own rather than on the day cell, through
  `--tk-calendar-nav-button-size` (28px) and `--tk-calendar-nav-icon-size`
  (20px). The two only ever shared a value by coincidence: 40px is a comfortable
  day target and a needlessly wide arrow, and the header paid for it twice,
  since the caption reserves `nav-button * 2 + h-padding` at each end. Four 40px
  arrows took 192px of a 336px card and left the label 144px; at 28px the
  reserve is 112px and the label gets 224px, which is what stopped a four-digit
  year disappearing behind the ellipsis on a long month. The day grid is
  untouched — `cell-size` still sizes the cells, the weekday row and the
  week-number column.

  Inside that caption the label takes the whole space between the arrows
  (`flex: 1`) rather than sizing to its text. Otherwise the header stayed
  restless even with the card pinned: "September 2026" and "May 2026" are
  different widths, so the month and year buttons — and their hover boxes —
  shifted on every arrow click. The box now stays put and only the text inside
  it changes.

  The same width reaches the two boxes between the card and the caption. The nav
  is positioned against `.tk-calendar-months`, not against the card, and neither
  that element nor the month inside it had a width of its own — both sized to
  their content, so the month name still decided how wide they were. The card
  centres them, so a narrower month moved both edges inward and the arrows,
  inset from those edges, drifted with them. All four boxes now share
  `--tk-calendar-body-width`, and a `numberOfMonths > 1` row is exempt
  throughout.

- [#206](https://github.com/turkishtechnology/takeoff-v2/pull/206)
  [`a0da4d6`](https://github.com/turkishtechnology/takeoff-v2/commit/a0da4d65d8dec7dc3fde0885d5dc706833a2e60c)
  Thanks [@pinaryalcinduran](https://github.com/pinaryalcinduran)! - Two opt-in
  classes for composing a date picker out of `Popover` and `Calendar`.

  There is no DatePicker component — the pattern is documented instead. What the
  design system supplies is the pair of corrections the composition needs, so
  every picker looks the same without each app writing its own:

  - `tk-datepicker-panel` on `Popover.Content` lifts the bubble's 296px width
    cap and its padding, so a calendar fits instead of being clipped, and drops
    the grid's standalone border once it is floating.
  - `tk-input-action` on `Popover.Trigger` matches the in-field action buttons
    when the trigger sits inside an `Input`. It belongs to `Input` rather than
    to this pattern — it is the opt-in hook for any control a consumer places in
    a field, and carries no rules of its own: it joins the lists the Input
    recipe already uses, so an in-field trigger is `Input.ClearButton`'s twin at
    every size.

  Neither is emitted automatically; apply them through `classNames`.

## 0.4.0

### Minor Changes

- [#183](https://github.com/turkishtechnology/takeoff-v2/pull/183)
  [`de05dc2`](https://github.com/turkishtechnology/takeoff-v2/commit/de05dc251633de7e90dcf9839703c9abd433b044)
  Thanks [@pinaryalcinduran](https://github.com/pinaryalcinduran)! - Drop
  `full-screen` from `Drawer`'s `placement`.

  `placement` answers which edge the panel belongs to, and every other value in
  the union drives a directional slide off that edge. `full-screen` answered a
  different question — how big the panel is — and had to opt out of the axis it
  was sitting on: the recipe gave it `transition: none` and `transform: none`,
  then reintroduced a scale + opacity pair so it had any entry animation at all.
  One value in a four-value enum carrying its own animation model is the shape
  of a second concern wearing the first one's clothes.

  `DrawerPlacement` is now `'left' | 'right' | 'top' | 'bottom'`, and the
  `[data-placement='full-screen']` blocks are gone from the drawer recipe. A
  full-screen drawer is built by keeping the edge that owns the slide-in and
  stretching `Drawer.Panel` to the viewport with a style override — documented
  with a live example on the Drawer docs page. Leave `transform` alone in that
  override; the recipe drives the open/close slide through it.

  Consumers passing `placement="full-screen"` get a type error and should move
  to the override. Nothing else about the drawer changes.

- [#177](https://github.com/turkishtechnology/takeoff-v2/pull/177)
  [`74eae25`](https://github.com/turkishtechnology/takeoff-v2/commit/74eae2587456961722a841ca96470a86e3db5bca)
  Thanks [@pinaryalcinduran](https://github.com/pinaryalcinduran)! - Add the
  `Upload` file control — a click-to-browse trigger, a drag-and-drop dropzone, a
  per-file list with previews and status, validation, and a read-only view mode
  — plus the matching `tk-upload` recipes in the tokens package.

  `Upload` is composition-first: the root owns the value and the validation, and
  every capability comes from placing the matching part rather than toggling a
  prop — no `Upload.Dropzone`, no drag-and-drop. The anatomy is
  `Upload.Dropzone`, `Upload.Actions`, `Upload.Trigger`, `Upload.Submit`, and
  `Upload.List` with an `Upload.Item` per file, whose `Upload.ItemPreview` /
  `Upload.ItemContent` / `Upload.ItemActions` regions render by default and are
  replaced by composing that part in the row.

  It owns selection, validation, and drag-and-drop only — no part performs the
  network upload, `Upload.Submit` included. That stays the consumer's: started
  from `onFileAccept` as files are accepted, or from `Upload.Submit`'s `onClick`
  when the user sends the batch. `status` / `progress` are consumer-owned for
  the same reason. The component only displays them (`idle` / `uploading` /
  `processing` / `completed` / `error`), and the progress bar draws only while
  `uploading` with a numeric `progress`.

  `Upload.Submit` is a `Button` that disables itself whenever sending makes no
  sense — while the value is empty, and while a batch is already going (any file
  `uploading` or `processing`), which is the double-submit guard the status
  vocabulary makes cheap. It takes `Upload.Trigger`'s `outlined` / `neutral`
  treatment rather than Button's own. Its place is beside the Trigger, in the
  zone — browse and send are one decision — and since the zone stacks its
  children, the two go in an `Upload.Actions`: a layout row that holds whatever
  is put in it, `--spacing-m-base` apart, so a third control or a file count
  sits on the same line just as well. `readOnly` leaves Submit live, since
  handing a fixed list upstream does not change it.

  The value is an `UploadFile` that points at a `File` rather than being one — a
  plain object with no constructor to import, so an attachment that already
  lives on the server is described with a `url` and an optional `thumbUrl`.
  Validation runs on `accept`, `maxFileSize`, `maxFileCount`, and `multiple`;
  rejected files never enter `value`, and `onFilesReject` hands back the limit
  that broke (`file-too-large`, `file-invalid-type`, `too-many-files`) rather
  than a sentence. `onFileAccept` reports only the entries that just arrived.

  `Upload.ItemAction` is the single per-file control: `action` names it and is
  mirrored as `data-action`, `'download'` and `'remove'` arrive wired, and any
  other name — `'preview'`, `'retry'` — takes its behavior from `onClick`, its
  glyph from `children`, and its wording from `label`. Built-in behavior runs
  after `onClick` unless it is `preventDefault()`ed — the same veto
  `Upload.Trigger` honours, and one `Upload.Dropzone` deliberately does not,
  since on a drop `preventDefault()` is required boilerplate rather than an
  intent. The part is polymorphic, so `as="a"` with an `href` hands the download
  to the platform, and an `as`-rendered control stays activatable from the
  keyboard.

  `Upload.ItemPreview` draws an image thumbnail (`thumbUrl`, or the file itself
  through an object URL revoked on unmount), a shipped Takeoff icon for the
  known formats, or the uppercased extension as a badge — matched on extension
  first, MIME type second, with a failed image falling back to the icon.

  Every word the component renders on its own comes from a root prop, one per
  string — `uploadingLabel`, `processingLabel`, `completedLabel`, `errorLabel`,
  `progressLabel`, `downloadLabel`, `removeLabel` — so a localized app sets them
  app-wide through the provider's `components` map. The accessible-name three
  take `{name}` as a placeholder rather than a suffix, so a translation can move
  the file name inside the sentence; emptying a status string silences it, while
  the other three are accessible names on icon-only controls and cannot be
  silenced. File size is a number, not a label, so `Intl` formats it in the
  runtime's locale.

  `readOnly` keeps files rendered and downloadable but drops the remove action
  entirely and freezes `Upload.Trigger` in place; `disabled` changes no shape
  and goes inert under the root's `data-disabled`; `invalid` is the danger
  treatment. All three resolve as `own prop ?? Field ?? false`, and composing
  inside a `Field` wires the label and helper/error text to the root's
  `role="group"`.

  The docs API generator changed with it: `escapeMarkdownCell` now writes `{`
  and `}` as entities outside inline code spans, because a JSDoc `@defaultValue`
  carrying a `{name}` placeholder reached the mdx unescaped and MDX parsed it as
  a JSX expression, failing SSG. It is shared infrastructure rather than an
  Upload detail — every generated API table goes through it, so re-running
  `gen:api` can reflow cells on component pages that have nothing to do with
  this change.

### Patch Changes

- [#178](https://github.com/turkishtechnology/takeoff-v2/pull/178)
  [`11a602a`](https://github.com/turkishtechnology/takeoff-v2/commit/11a602a841b11852783e43a5d93efb367481d552)
  Thanks [@pinaryalcinduran](https://github.com/pinaryalcinduran)! - Stop Button
  and Chip from thickening the icons they hold.

  Both recipes coloured the SVGs in their icon slots with `fill: currentColor`
  **and** `stroke: currentColor` — a defensive pair carried since the first
  Button commit, so that a glyph would take the control's colour whether it was
  drawn as a fill or as a stroke. On the Takeoff icon set, which draws every
  glyph as a filled path, the second declaration is not a no-op: it paints SVG's
  default 1-unit-wide outline centred on each path edge, adding a full unit to a
  24-unit glyph. A close mark's arms went from ~1.5 units to ~2.5 — roughly 1.6x
  the intended weight, and visibly heavier than the same icon rendered outside a
  button (an Upload row's status marks next to its action buttons made the
  difference obvious).

  The `stroke` is dropped from `.tk-button-content svg` /
  `.tk-button-spinner svg` and `.tk-chip-remove svg`. The eight icons that
  genuinely are stroke-drawn (`funnel`, `filter-horizontal`) carry their own
  `stroke="currentColor"` and `stroke-width` attributes, so they keep colouring
  correctly — which is also why the fix is a removal rather than a
  `stroke: none`, since that would override those attributes and erase the
  glyphs entirely.

- [#184](https://github.com/turkishtechnology/takeoff-v2/pull/184)
  [`04aad7d`](https://github.com/turkishtechnology/takeoff-v2/commit/04aad7d8610a0570e76a7499562e28d0829d54de)
  Thanks [@pinaryalcinduran](https://github.com/pinaryalcinduran)! - Give
  `Field`'s label and the standalone `Label` the inset their design tokens have
  always defined for them.

  `.tk-field-label` and `.tk-label` carried no padding at all, so a label sat
  flush against the edge of its wrapper while the `input-external-label-*`
  family — the same family `Input` and `Select` already read their padding, gap,
  and radius from — shipped `label-h-padding` / `label-v-padding` entries that
  no recipe consumed. Both recipes now apply them: `8px` horizontal, `0`
  vertical. `Field` steps down to the small variant (`6px`) when the control it
  wraps reports `data-size="small"`, matching how `Input` and `Select` scale;
  the standalone `Label` has no size context to read, so it stays on the large
  inset.

  Two hand-written offsets go away in the same pass. The required asterisk's
  `margin-inline-start: 0.125rem` is dropped so `*` sits tight against the label
  text as the design shows it — on `Field`'s `.tk-field-asterisk` span and on
  `Label`'s `[data-required]::after` alike. The helper text's
  `margin-block-start: var(--spacing-xxs)` is dropped too, because `Field`'s
  root already spaces its rows with `--input-external-label-base-div-gap`; the
  extra `2px` stacked on top of that gap and pushed description and error
  messages `6px` below the control instead of the intended `4px`.

  Styling only — no markup, class name, token value, or API changes.

- [#190](https://github.com/turkishtechnology/takeoff-v2/pull/190)
  [`d71dfad`](https://github.com/turkishtechnology/takeoff-v2/commit/d71dfad6299c609efd3ed5be196343c644cece89)
  Thanks [@pinaryalcinduran](https://github.com/pinaryalcinduran)! - Move the
  wrapper icons onto the official Takeoff set and settle a batch of panel / row
  sizing issues that came out of it.

  **Official glyphs.** `Alert.Close`, `Chip`'s remove control,
  `Input.ClearButton`, `Input.Increment` / `Input.Decrement` and
  `Field.ErrorMessage` now render `@takeoff-icons/react` glyphs (`close`,
  `chevron-top` / `chevron-bottom`, `alert-circle`) instead of the inline
  Lucide-derived placeholders, and `Checkbox.Indicator` renders the official
  `check` / `remove`. The placeholder module keeps only the three glyphs the
  icon set does not ship — `info` and `eye` / `eye-off` are still missing as of
  `@takeoff-icons/react` 0.2.0, so `Field.Description` and `Input.RevealButton`
  stay on their inline SVGs; the stroked Lucide base and every replaced glyph
  are deleted.

  Swapping the art changes its optical size, because the official glyphs are
  drawn well inside the 24×24 grid: the check spans ~9.3 units against the
  placeholder's 17. Two recipes compensate so nothing looks bigger or smaller
  than before. The Checkbox icon box scales the svg per size and per state (base
  22px / 14px, small 18px / 12px, with `flex: none` so the icon box cannot
  squash it back down), which keeps the painted mark's width within ~0.2px of
  the placeholder's at both sizes. `Field.ErrorMessage`'s icon drops to the
  helper-text size and lifts 1px, since the edge-to-edge official glyph read
  larger and lower than the inset placeholder the description still renders.

  **Alert.** The filled surface's action colour is qualified with `.tk-button`
  (`.tk-alert-action.tk-button`). The rule and the Button's own variant colour
  were both `(0,4,0)`, so the winner came down to source order — and CSS
  minifiers reorder equal-specificity rules, which is why a filled toast's
  action label rendered light in dev and variant-coloured (dark green on green,
  ~1.9:1 contrast) in a production build. The gradient appearance now takes a
  `$gradient-border-color` (defaulting to the variant's base colour) instead of
  inheriting the sub-base border, and `Alert.Close` anchors to the top-right of
  the row rather than being centred.

  **Chip / Input.** `chip-size` sets `height` instead of `min-height`, so the
  size token is the outer box: with the root's `box-sizing: border-box` the
  border and padding resolve inside it and a chip measures exactly 20 / 24 /
  28px instead of overshooting to 22 / 26 / 34. Chips inside an Input are
  additionally pinned to the field's own line box, so committing the first tag
  no longer pushes the bordered row open — the row keeps its height whether it
  is empty or full.

  **Tabs.** In the horizontal `divided` type the strip's rule moves from the
  list's `border-bottom` into its padding box as a 1px background line. The list
  is a scroll container, and a scroll container clips its children at the
  padding box, so a trigger could never paint over a rule that lived in the
  border area. Every divided tab now carries the same bottom border pulled 1px
  down over that line and only its colour flips on selection, so the active tab
  merges into the panel without the 1px height jump and the grey `currentColor`
  flash the previous version animated through.

  **Select / Dropdown group headings.** Both panels' group headings now carry
  their own divider: `Select.Label` and `Dropdown.Label` are flex rows whose
  `::after` rule runs out to the panel edge, so consecutive groups read as
  banded sections and neither panel needs a `Select.Separator` /
  `Dropdown.Separator` between them (the parts stay, for separating plain
  items). The headings also drop the uppercase / letter-spacing treatment and
  move to `--text-dark` at 400 weight, with an 8px inline inset — the same one
  the items use, so the rule stays flush at every size — 10px between text and
  rule, and a type step per size: 11px in `small`, `--desktop-body-xs-size` in
  `base`, `--desktop-body-s-size` in `large`.

- [#192](https://github.com/turkishtechnology/takeoff-v2/pull/192)
  [`2ae641f`](https://github.com/turkishtechnology/takeoff-v2/commit/2ae641fc543bda895cd7f867ca405d26ca989ed8)
  Thanks [@pinaryalcinduran](https://github.com/pinaryalcinduran)! - Retire the
  last inlined glyphs now that `@takeoff-icons` 0.3.0 ships them:
  `Field.Description` uses `info` and `Input.RevealButton` uses `eye-open` /
  `eye-closed`, so the `placeholderIcons` module is gone and every glyph
  react-spar renders comes from the official icon set.

  With both helper-text glyphs now drawn edge to edge on the official 24x24
  grid, the field recipe's size-and-lift correction folds back from an
  error-only override into the shared description/error icon rule, so the two
  line up identically.

  Also drops `renderIconSymbol`, dead since the compound API landed: nothing
  called it, it was never exported from the package root, and no component emits
  the `data-icon-kind` attribute it documented.

- [#192](https://github.com/turkishtechnology/takeoff-v2/pull/192)
  [`2ae641f`](https://github.com/turkishtechnology/takeoff-v2/commit/2ae641fc543bda895cd7f867ca405d26ca989ed8)
  Thanks [@pinaryalcinduran](https://github.com/pinaryalcinduran)! - Give the
  table's sort and pagination controls glyphs that read unambiguously. Sorting
  now uses up/down arrows instead of chevrons, which already mean disclosure
  both in the table's own row-expand toggle and across the library, and
  first/last page use double chevrons instead of plain arrows that were easy to
  mistake for previous/next.

## 0.3.0

### Minor Changes

- [#154](https://github.com/turkishtechnology/takeoff-v2/pull/154)
  [`1c08ee7`](https://github.com/turkishtechnology/takeoff-v2/commit/1c08ee748f491159fdf6da715d8673a845fa58d9)
  Thanks [@pinaryalcinduran](https://github.com/pinaryalcinduran)! - Give the
  `Tooltip` and `Popover` pointer arrows a border that continues the bubble's
  outline.

  The arrow now draws a border on its two outer edges in the variant's border
  color, while the neck where it joins the content stays open (no seam line).
  This holds across every variant and on all four placements.

  `Tooltip.Arrow` / `Popover.Arrow` render this by default; passing your own
  `children` still overrides it.

- [#148](https://github.com/turkishtechnology/takeoff-v2/pull/148)
  [`2c740ee`](https://github.com/turkishtechnology/takeoff-v2/commit/2c740ee4247be57aeedad51fc5d7690963b3bb13)
  Thanks [@pinaryalcinduran](https://github.com/pinaryalcinduran)! - Add the
  Stepper compound component (`Stepper`, `Stepper.Item`, `Stepper.Title`,
  `Stepper.Description`) with controlled/uncontrolled active-step state, linear
  progression gating, status indicators, compact mode, and
  orientation/size/reverse variants — plus the matching `tk-stepper` recipe in
  the tokens package.

  Accessibility and API surface:

  - Localizable status suffixes through the root `completedLabel`/`errorLabel`
    props (default `'completed'`/`'error'`; an empty string drops the suffix).
  - `Stepper.Description` links to the trigger via `aria-describedby` instead of
    inflating the accessible name, and now requires rendering inside
    `Stepper.Item`.
  - `indicator` also accepts a `(state: StepperIndicatorState) => ReactNode`
    render function; returning `undefined` falls back to the built-in glyphs, so
    numbered steps surface the check once completed.
  - Arrow keys (following `orientation`), Home, and End move focus between step
    triggers.
  - `data-clickable` is no longer present on the active step — its press
    re-emits `onStepClick` but cannot change the selection — and a non-clickable
    active step no longer emits `onStepClick`.

  Recipe:

  - Rail endpoints are bound to `--stepper-items-rail-gap` and keep a symmetric
    clearance from the adjacent indicators.
  - Reverse layouts mirror the default content/indicator spacing instead of
    double-counting the gap.
  - Indicator surfaces and glyph colors use the theme-adaptive `--static-light`
    (dark-mode safe), with hover feedback on clickable steps and color
    transitions on the indicator.

- [#147](https://github.com/turkishtechnology/takeoff-v2/pull/147)
  [`0259edf`](https://github.com/turkishtechnology/takeoff-v2/commit/0259edf676b85e8600baecf66684b760b548af83)
  Thanks [@pinaryalcinduran](https://github.com/pinaryalcinduran)! - Add Divider
  component: horizontal/vertical separator with `appearance`
  (solid/dashed/dotted), `align` label placement, and `decorative` a11y opt-out.
  The line follows `currentColor`, dashed/dotted render via CSS gradients
  (legible at 1px, with forced-colors/print border fallback), and children
  render in a wrapper-owned `label` slot.

- [#150](https://github.com/turkishtechnology/takeoff-v2/pull/150)
  [`a944956`](https://github.com/turkishtechnology/takeoff-v2/commit/a944956633b37949432b7c339b6788bb319674a4)
  Thanks [@pinaryalcinduran](https://github.com/pinaryalcinduran)! - Add the
  Progress compound component (`Progress`, `Progress.Track`,
  `Progress.Indicator`, `Progress.Value`) with linear and circular appearances,
  small/base/large sizes, fill color variants, an indeterminate mode, a disabled
  state, and automatic label/disabled wiring when composed inside a `Field` —
  plus the matching `tk-progress` recipe in the tokens package. The root emits
  `data-complete` when the value reaches `max`, warns in dev on an inverted
  `min`/`max` range, and writes the fill/arc progress as inline style so
  stylesheet rules cannot override it.

- [#151](https://github.com/turkishtechnology/takeoff-v2/pull/151)
  [`2a38d63`](https://github.com/turkishtechnology/takeoff-v2/commit/2a38d6375a26756ba49e70faa8da77aa007bc252)
  Thanks [@pinaryalcinduran](https://github.com/pinaryalcinduran)! - Add
  `Select.Viewport` and `Select.Arrow` compound parts.

  - **`Select.Viewport`** — headless scroll region that wraps the options.
    Select now uses a viewport-only scroll model: the panel itself no longer
    scrolls, so wrap long option lists in `Select.Viewport` (bounded height +
    the shared `takeoff-scrollbar`).
  - **`Select.Arrow`** — optional pointer from the panel to the trigger,
    positioned by Floating UI and filled to match the panel surface. Render it
    inside `Select.Content` as a sibling of `Select.Viewport`.

  **Breaking:** `.tk-select-content` no longer scrolls — a long list without a
  `Select.Viewport` wrapper will overflow instead of scrolling.

- [#149](https://github.com/turkishtechnology/takeoff-v2/pull/149)
  [`c51d4e5`](https://github.com/turkishtechnology/takeoff-v2/commit/c51d4e563f9900f9e5bc450133d76f6038477072)
  Thanks [@pinaryalcinduran](https://github.com/pinaryalcinduran)! - Add the
  Skeleton loading-placeholder component with `rectangle`/`circle` shapes, a
  shimmer animation matching the Figma spec (fixed 48px highlight band,
  compositor-only transform sweep, hidden under `prefers-reduced-motion`),
  width/height sizing through CSS custom properties, and default `aria-hidden` —
  plus the matching `tk-skeleton` recipe in the tokens package.

- [#165](https://github.com/turkishtechnology/takeoff-v2/pull/165)
  [`b12d164`](https://github.com/turkishtechnology/takeoff-v2/commit/b12d1641b1930b25decc4b0dee1505f483678e4b)
  Thanks [@pinaryalcinduran](https://github.com/pinaryalcinduran)! - Add the
  `Slider` component for picking a number, a range, or any set of ordered values
  from a continuous scale.

  `Slider` is v2-owned — Spar ships no slider primitive — so the wrapper owns
  the value math, pointer dragging, and the accessibility surface. Takeoff
  Core's `tk-slider` implements only pointer dragging, so full keyboard support
  and the `role="slider"` ARIA model are authored here: each thumb is its own
  slider element with `aria-valuenow` / `aria-valuemin` / `aria-valuemax`, arrow
  keys move by `step`, Page Up/Down by ten steps, and Home/End jump to the
  bounds.

  Set `range` for a multi-handle slider: the value becomes an array and one
  thumb renders per entry, so `defaultValue={[20, 50, 80]}` gives three handles
  (two by default). Dragging one handle past another swaps them so the committed
  array stays ascending; the keyboard clamps each thumb against its neighbours
  instead. This widens Takeoff Core's `tk-slider`, whose `range` commits a
  `[min, max]` pair only. Composing inside a `Field` inherits `disabled` /
  `readOnly` / `invalid` / `required` and wires the label to the first thumb.

  `orientation="vertical"` runs the rail bottom-to-top — the bottom edge is
  `min`, dragging upward increases the value, and each thumb reports the axis
  through `aria-orientation`. A vertical rail has no intrinsic length, so it
  fills its container's height (as a horizontal rail fills its width) — give the
  parent a height.

  The default anatomy is `Slider.Track` wrapping `Slider.Range` and one
  `Slider.Thumb` per value; all parts stay composable when a layout needs them
  placed by hand. `Slider.Ticks` (step marks) and `Slider.Value` (value readout)
  are opt-in. `Slider.Value` also takes function-children, which is the only way
  to read an uncontrolled slider's value without lifting state out of it.

  Each thumb carries a value bubble that appears while it is dragged or focused.
  By default it is a lightweight CSS-positioned node parented to the handle —
  not the `Tooltip` component — because a floating overlay observes the moving,
  continuously-resizing bubble with a ResizeObserver, which lags the drag and
  trips the browser's benign "ResizeObserver loop" warning. The CSS bubble is
  `aria-hidden` (the value is announced once, through the thumb) and
  `classNames` / `slotProps.tooltip` style it.

  `Slider.Thumb` children replace the bubble's content — a plain node for static
  content, or a function receiving the thumb's value, formatted string, index,
  and drag/focus state for content that reacts to the drag. The handle and the
  bubble chrome are always the thumb's; children swap only what the bubble
  shows.

  Core's `type` prop and its bounds-label row are deliberately not carried over.
  An indicator below the rail is anatomy, not a variant, so `Slider.Ticks` is
  composed in when wanted — the same treatment Core's Input `mode` received.

### Patch Changes

- [#152](https://github.com/turkishtechnology/takeoff-v2/pull/152)
  [`369209d`](https://github.com/turkishtechnology/takeoff-v2/commit/369209db4a071d53e6230b20342c82f123688b74)
  Thanks [@pinaryalcinduran](https://github.com/pinaryalcinduran)! - Fix
  floating-layer stacking so popovers, selects and tooltips are never painted
  behind a Dialog/Drawer.

  These surfaces all portal to `<body>`, so their stacking against a modal is
  decided by z-index, not DOM order — yet they sat below the modal band (overlay
  `1500` / panel `1501`). A column filter (or any popover/select) opened inside
  a Drawer was therefore painted behind it.

  The floating-layer scale is reordered to sit above the modal band, matching
  Chakra/MUI:

  - Select content: `800` → `1600`
  - Popover content: `1300` → `1600` (same tier as Select; a Select opened
    inside a Popover resolves by DOM order since it portals later)
  - Tooltip content: `1300` → `2100` (ceiling, above Toast `2000` — a tooltip
    can annotate a control inside a toast)

  Final order: overlay `1500` < modal `1501` < select/popover `1600` < toast
  `2000` < tooltip `2100`.

- [#142](https://github.com/turkishtechnology/takeoff-v2/pull/142)
  [`8614c56`](https://github.com/turkishtechnology/takeoff-v2/commit/8614c564504577e22c330c89df27d23cf8ddbd57)
  Thanks [@pinaryalcinduran](https://github.com/pinaryalcinduran)! - Remove the
  Breadcrumb separator variant API and render the default separator with the
  Takeoff chevron-right icon. Custom separators now compose through
  `Breadcrumb.Separator` children.

- [#143](https://github.com/turkishtechnology/takeoff-v2/pull/143)
  [`945c496`](https://github.com/turkishtechnology/takeoff-v2/commit/945c4967cc773fde11def7936abbe41ad635c7d1)
  Thanks [@pinaryalcinduran](https://github.com/pinaryalcinduran)! - Create new
  Dropdown component, including a scrollable `Dropdown.Viewport` region that
  keeps the highlighted item in view during keyboard navigation.

  Requires the upstream Spar `DropdownMenuViewport` support from
  turkishtechnology/spar#188.

## 0.2.0

### Minor Changes

- [#56](https://github.com/turkishtechnology/takeoff-v2/pull/56)
  [`520fcd0`](https://github.com/turkishtechnology/takeoff-v2/commit/520fcd0983739abcfbf277ed9f0b85a3be6739b9)
  Thanks [@ulasturann](https://github.com/ulasturann)! - Complete Input parity
  with takeoff-ui: chips, counter, and styling fixes.

  - Added `Input.Chips` and `Input.Chip` for chips/tags inputs. `Input.Chips`
    owns a `string[]` value (controlled `value` / `onValueChange` or
    uncontrolled `defaultValue`), commits the trimmed field text on Enter or an
    optional `separator`, removes the last tag on Backspace, and supports `max`
    / `allowDuplicates`. `Input.Chip` is a removable token with a focusable,
    labelled remove button. v1 is `string[]`-only (no object values /
    `chipLabelKey` / `chipOptions` / `chipDisabled`).
  - Added the **counter** treatment: placing `Input.Decrement` /
    `Input.Increment` as direct children flanking `Input.Field` (outside
    `Input.Stepper`) now centers the value and paints the step buttons in the
    brand colour, matching takeoff-ui. No `mode` prop is introduced.
  - Added `useControllableState` and a `PlaceholderAdd` glyph.
  - Parity fixes: read-only field text is no longer dimmed (matches takeoff-ui),
    and the strength-meter gap and prefix/suffix dividers now use design tokens
    (`--spacing-xs` / `--spacing-px`).
  - Documented that masking/formatting is consumer-owned (via `Input.Field`
    `onChange`), the password reveal is a keyboard-accessible toggle, and number
    stepping is native-only.

- [#56](https://github.com/turkishtechnology/takeoff-v2/pull/56)
  [`520fcd0`](https://github.com/turkishtechnology/takeoff-v2/commit/520fcd0983739abcfbf277ed9f0b85a3be6739b9)
  Thanks [@ulasturann](https://github.com/ulasturann)! - Refactor Input compound
  anatomy and complete design-system parity.

  - Removed `Input.Container`.
  - Moved the bordered row onto the `Input` root.
  - Added `Input.LeadingIcon` and `Input.TrailingIcon`.
  - Added `Input.ClearButton`, `Input.Spinner`, and `Input.RevealButton`.
  - Added `Input.Strength`, a four-segment password strength meter that grades
    the field value and renders below the bordered row.
  - Added `Input.Stepper`, `Input.Decrement`, and `Input.Increment` for native
    number input stepping.
  - Reshaped the placeholder eye / eye-off icons to the design system's Material
    Symbols glyphs and added a matching `lock` icon.
  - `Field.Description` and `Field.ErrorMessage` now render a leading info /
    error icon, matching the design system's helper-text anatomy.

  **Breaking — migration.** `Input.Container` and its types/CSS are removed; the
  bordered row is now the `Input` root itself.

  - Markup: move the field, prefix/suffix, and icons directly inside `<Input>`.
    Old `startContent` / `endContent` move to the new `Input.LeadingIcon` /
    `Input.TrailingIcon` parts (these render `aria-hidden`; for interactive
    trailing content use `Input.ClearButton` / `Input.RevealButton` instead).

    ```tsx
    // before (0.1.2)
    <Input>
      <Input.Container startContent={<SearchIcon />} endContent={<ClearIcon />}>
        <Input.Field />
      </Input.Container>
    </Input>

    // after
    <Input>
      <Input.LeadingIcon>
        <SearchIcon />
      </Input.LeadingIcon>
      <Input.Field />
      <Input.TrailingIcon>
        <ClearIcon />
      </Input.TrailingIcon>
    </Input>
    ```

  - Types: replace `InputContainerProps` (and `InputContainerOwnProps` /
    `InputContainerSlot`) with `InputProps`, or the relevant part props
    (`InputLeadingIconProps` / `InputTrailingIconProps`).
  - CSS: retarget custom selectors — `.tk-input-container` → `.tk-input` (the
    row box, border, `:hover`, `:focus-within`, and the `[data-invalid]` /
    `[data-disabled]` / `[data-readonly]` state hooks now live on the
    `.tk-input` root); `.tk-input-start-content` → `.tk-input-leading-icon`
    (`Input.LeadingIcon`); `.tk-input-end-content` → `.tk-input-trailing-icon`
    (`Input.TrailingIcon`).

- [#104](https://github.com/turkishtechnology/takeoff-v2/pull/104)
  [`8c11f76`](https://github.com/turkishtechnology/takeoff-v2/commit/8c11f76c6bd2c38d3b9c911ec03625bd38260765)
  Thanks [@pinaryalcinduran](https://github.com/pinaryalcinduran)! - Drawer:
  rename the `dismissable` prop and the `Drawer.CloseButton` part, and add an
  opt-in `blur` prop to `Drawer.Overlay`.

  > **Heads-up for consumers — these are breaking renames.** They are released
  > as `minor` (not `major`) on purpose while the library has a single consumer,
  > to avoid churning the major version during this phase. A find-and-replace
  > covers the migration:
  >
  > - **Prop:** `<Drawer dismissable={false}>` → `<Drawer dismissible={false}>`
  > - **Part:** `<Drawer.CloseButton>` → `<Drawer.Close>`
  > - **Type:** `DrawerCloseButtonProps` → `DrawerCloseProps`
  > - **CSS class:** `.tk-drawer-close-button` → `.tk-drawer-close`
  >
  > New: `<Drawer.Overlay blur />` adds a soft backdrop blur (emits
  > `data-blur`).

### Patch Changes

- [#109](https://github.com/turkishtechnology/takeoff-v2/pull/109)
  [`7e04360`](https://github.com/turkishtechnology/takeoff-v2/commit/7e0436013b47f3169a0a7bc1efa421a60d81744e)
  Thanks [@pinaryalcinduran](https://github.com/pinaryalcinduran)! - Add the
  compound Alert component with variant and appearance styling, actions, close
  handling, docs, and token-driven alert recipes.

- [#126](https://github.com/turkishtechnology/takeoff-v2/pull/126)
  [`98c787d`](https://github.com/turkishtechnology/takeoff-v2/commit/98c787d2cbb0fd81766a882cfe792f91d49a9395)
  Thanks [@pinaryalcinduran](https://github.com/pinaryalcinduran)! - Update
  colors of headers for dark mode in card, dialog and drawer components

- [#112](https://github.com/turkishtechnology/takeoff-v2/pull/112)
  [`9f778a8`](https://github.com/turkishtechnology/takeoff-v2/commit/9f778a8c056c20a78d1afa402fb970163072491f)
  Thanks [@pinaryalcinduran](https://github.com/pinaryalcinduran)! - Add the new
  Spinner component with size, variant, and appearance options, accessibility
  defaults, decorative `aria-hidden` handling, token recipe styles, and
  documentation.

- [#103](https://github.com/turkishtechnology/takeoff-v2/pull/103)
  [`624a7f4`](https://github.com/turkishtechnology/takeoff-v2/commit/624a7f4a37c8f4645bd95cf50175323c37c55a08)
  Thanks [@pinaryalcinduran](https://github.com/pinaryalcinduran)! - Add Card
  component with compound sections, styles, and docs

- [#94](https://github.com/turkishtechnology/takeoff-v2/pull/94)
  [`36b535d`](https://github.com/turkishtechnology/takeoff-v2/commit/36b535d7bcfc9be7e1de8bd170d41a58e2920a78)
  Thanks [@ulasturann](https://github.com/ulasturann)! - Add the compound
  `Breadcrumb` component (`Breadcrumb`, `BreadcrumbList`, `BreadcrumbItem`,
  `BreadcrumbLink`, `BreadcrumbPage`, `BreadcrumbSeparator`) along with its
  design-system styles and docs.

- [#107](https://github.com/turkishtechnology/takeoff-v2/pull/107)
  [`6b26c62`](https://github.com/turkishtechnology/takeoff-v2/commit/6b26c62e303fff9d809f9aae920623adedef4c81)
  Thanks [@pinaryalcinduran](https://github.com/pinaryalcinduran)! - Add the new
  `Chip` component to `@takeoff-ui/react-spar` with token-driven styles in
  `@takeoff-design/tokens`.

  The new component includes clickable and removable variants,
  keyboard-accessible interaction behavior, disabled states, and matching visual
  feedback for interactive chips.

- [#131](https://github.com/turkishtechnology/takeoff-v2/pull/131)
  [`b05ba5f`](https://github.com/turkishtechnology/takeoff-v2/commit/b05ba5f5786aced57fae99ab50c64e12ef310445)
  Thanks [@pinaryalcinduran](https://github.com/pinaryalcinduran)! - Update
  close button styles in alert dialog and drawer components

- [#56](https://github.com/turkishtechnology/takeoff-v2/pull/56)
  [`520fcd0`](https://github.com/turkishtechnology/takeoff-v2/commit/520fcd0983739abcfbf277ed9f0b85a3be6739b9)
  Thanks [@ulasturann](https://github.com/ulasturann)! - More Input fixes from
  the review:

  - `Input.Chips` ignores keystrokes during IME composition, so pressing Enter
    to confirm a CJK candidate no longer commits a half-composed chip.
  - `Input.Chips`'s key handling now re-binds when the field element is replaced
    (e.g. a re-keyed/remounted `Input.Field`), so Enter/Backspace keep working.
  - `Input.ClearButton` now clears chips too: it stays visible while there are
    committed tags (not only typed text) and one click wipes the typed text and
    every tag. Content-owning parts register a reset with the Input so a single
    clear empties the whole field.
  - Drop 5 dead positional parameters from the `input-size` SCSS mixin (their
    bodies were removed in the anatomy refactor); compiled CSS is unchanged.

- [#56](https://github.com/turkishtechnology/takeoff-v2/pull/56)
  [`520fcd0`](https://github.com/turkishtechnology/takeoff-v2/commit/520fcd0983739abcfbf277ed9f0b85a3be6739b9)
  Thanks [@ulasturann](https://github.com/ulasturann)! - Input: gate the counter
  look on an explicit `data-layout="counter"` hook.

  The counter treatment (centered value with brand-coloured flanking
  increment/decrement buttons) is selected by setting `data-layout="counter"` on
  the `Input` root. Without the attribute, the same markup renders as a plain
  left-aligned number field, so the styled treatment is an explicit, documented
  opt-in rather than something inferred from element placement.

  ```tsx
  <Input data-layout="counter">
    <Input.Decrement />
    <Input.Field type="number" />
    <Input.Increment />
  </Input>
  ```

  The change is entirely in the `tk-input` recipe; no `@takeoff-ui/react-spar`
  component code changes (the `Input` root already forwards arbitrary `data-*`
  attributes to the DOM).

- [#91](https://github.com/turkishtechnology/takeoff-v2/pull/91)
  [`f9a14e8`](https://github.com/turkishtechnology/takeoff-v2/commit/f9a14e8b54ed87790ae8ea06825aefd771e4148a)
  Thanks [@pinaryalcinduran](https://github.com/pinaryalcinduran)! - Update the
  styling of the switch component according to the design system

- [#92](https://github.com/turkishtechnology/takeoff-v2/pull/92)
  [`bcfc8c4`](https://github.com/turkishtechnology/takeoff-v2/commit/bcfc8c45cd4c40d17f4446c433f6e8c723ccc637)
  Thanks [@pinaryalcinduran](https://github.com/pinaryalcinduran)! - Update
  styles of the select component according to the design system

- [#65](https://github.com/turkishtechnology/takeoff-v2/pull/65)
  [`aa60d5b`](https://github.com/turkishtechnology/takeoff-v2/commit/aa60d5b2fa4be70acdc3a9eaa06c55aa7c1ef5ba)
  Thanks [@pinaryalcinduran](https://github.com/pinaryalcinduran)! - Refine
  button styles

- [#64](https://github.com/turkishtechnology/takeoff-v2/pull/64)
  [`c5ab13f`](https://github.com/turkishtechnology/takeoff-v2/commit/c5ab13fcdce3af5532b9e328da045204ac51a19b)
  Thanks [@pinaryalcinduran](https://github.com/pinaryalcinduran)! - Refine
  drawer styles

- [#101](https://github.com/turkishtechnology/takeoff-v2/pull/101)
  [`f3c5c27`](https://github.com/turkishtechnology/takeoff-v2/commit/f3c5c2744fb2a495abe3edb00412468e611c15c7)
  Thanks [@pinaryalcinduran](https://github.com/pinaryalcinduran)! - Add dialog
  component

- [#63](https://github.com/turkishtechnology/takeoff-v2/pull/63)
  [`c64f340`](https://github.com/turkishtechnology/takeoff-v2/commit/c64f340050781f46c62b5310055bf3c0aa0dc961)
  Thanks [@pinaryalcinduran](https://github.com/pinaryalcinduran)! - Refine
  popover styles

- [#120](https://github.com/turkishtechnology/takeoff-v2/pull/120)
  [`2d05b26`](https://github.com/turkishtechnology/takeoff-v2/commit/2d05b268ab669aca55acf2e12e2377167b6e6028)
  Thanks [@harun-demir](https://github.com/harun-demir)! - Add a customizable
  disclosure indicator to `Select`, mirroring `Accordion.Indicator`.
  `Select.Trigger` now renders a chevron at its trailing edge by default — it
  flips direction and turns the primary color when open. The new `indicator`
  prop on `Select.Trigger` overrides it: pass a node for a custom static icon, a
  render function `({ isOpen }) => …` to swap icons by open state, or `false` to
  hide it. A standalone `Select.Indicator` compound part (default chevron +
  render-prop children) is also available for full layout control inside the
  trigger's render-prop children.

  A render-function `children` on `Select.Trigger` opts out of the built-in
  indicator and value wrapper entirely, so full-layout-control usages own every
  node without a doubled chevron. The trigger's value region and indicator are
  now addressable slots (`value` / `indicator`) via `classNames` / `slotProps`.

  Chevrons come from the official `@takeoff-icons/react` set (outlined/rounded);
  `Accordion.Indicator` is switched to the same icons so both stay consistent.

  > **Heads-up (visual breaking) — released as `minor` on purpose.** Because the
  > trigger now shows a chevron by default, existing `Select` usages gain a
  > disclosure indicator without any code change. Per the 0.x release policy we
  > ship this as `minor` (not `major`) while the library has a single consumer,
  > to avoid churning the major version during this phase. Pass
  > `indicator={false}` to opt out.

- [#88](https://github.com/turkishtechnology/takeoff-v2/pull/88)
  [`aeb9c58`](https://github.com/turkishtechnology/takeoff-v2/commit/aeb9c587fe126e143b125420df7066fcb037ae4e)
  Thanks [@pinaryalcinduran](https://github.com/pinaryalcinduran)! -
  **Breaking:** Removed the `type` prop (`'default' | 'card'`) from `Radio`,
  together with the `card` variant. The exported `RadioType` type, the
  `data-type` attribute on `.tk-radio` / `.tk-radio-item`, and the
  `[data-type='card']` style recipe are all gone.

  Updated Radio styles and docs after the API removal, including focus,
  disabled, and invalid focus visuals for the remaining variants.

  Migration:

  - Remove the `type` prop: `<Radio type="card">` → `<Radio>` (and drop the
    no-op `type="default"`). The built-in `card` (bordered-row) presentation no
    longer exists — wrap the radio in your own bordered container (or the
    Takeoff `Card` tokens) if you need it.
  - Remove any `import type { RadioType } from '@takeoff-ui/react-spar'`; there
    is no replacement type.
  - Retarget custom CSS: selectors on `.tk-radio[data-type='card']` /
    `.tk-radio-item[data-type='card']` will never match again — replace them
    with your own class/wrapper.

- [#51](https://github.com/turkishtechnology/takeoff-v2/pull/51)
  [`6260d67`](https://github.com/turkishtechnology/takeoff-v2/commit/6260d6711b2e08ea00668b0faaa194167fed732d)
  Thanks [@pinaryalcinduran](https://github.com/pinaryalcinduran)! - Add teal,
  white, dark badge variants; fix outlined border colors and update dot size to
  8px

- [#89](https://github.com/turkishtechnology/takeoff-v2/pull/89)
  [`548cfc4`](https://github.com/turkishtechnology/takeoff-v2/commit/548cfc42e92ee3716582d2f0a13be1967301de8e)
  Thanks [@pinaryalcinduran](https://github.com/pinaryalcinduran)! -
  **Breaking:** Removed the `type` prop (`'default' | 'card'`) from `Checkbox`,
  together with the `card` variant. The exported `CheckboxType` type, the
  `data-type` attribute on the checkbox root, and the
  `.tk-checkbox[data-type='card']` style recipe are all gone.

  Updated Checkbox styles and docs to match the simplified API, including
  disabled, focus, and invalid focus visuals for the remaining default variant.

  Migration:

  - Remove the `type` prop: `<Checkbox type="card">` → `<Checkbox>` (and drop
    the no-op `type="default"`). The built-in `card` (bordered-row) presentation
    no longer exists — wrap the checkbox in your own bordered container (or the
    Takeoff `Card` tokens) if you need it.
  - Remove any `import type { CheckboxType } from '@takeoff-ui/react-spar'`;
    there is no replacement type.
  - Retarget custom CSS: selectors on `.tk-checkbox[data-type='card']` /
    `[data-type='default']` will never match again — replace them with your own
    class/wrapper.

- [#100](https://github.com/turkishtechnology/takeoff-v2/pull/100)
  [`9263be0`](https://github.com/turkishtechnology/takeoff-v2/commit/9263be048ad5cabbe9a24238514f6f869395a501)
  Thanks [@pinaryalcinduran](https://github.com/pinaryalcinduran)! - Add `Tabs`
  component built on the Spar primitive, with horizontal and vertical
  orientation, four appearances (`basic`, `compact`, `divided`, `expanded`),
  three color variants (`primary`, `info`, `neutral`), and three sizes (`small`,
  `base`, `large`). Exposes the compound `Tabs.List` / `Tabs.Trigger` /
  `Tabs.Content` API and forwards Spar's controlled/uncontrolled selection
  state.

- [#119](https://github.com/turkishtechnology/takeoff-v2/pull/119)
  [`04ecf50`](https://github.com/turkishtechnology/takeoff-v2/commit/04ecf504f641fa81305cb5f354ac92a1c6ea069a)
  Thanks [@pinaryalcinduran](https://github.com/pinaryalcinduran)! - Add the
  Toast component and toaster styles.

  - Added React Spar `Toast`, `Toaster`, and `createToaster` exports powered by
    the Spar headless toast controller.
  - Added default Alert-based toast rendering with title, description, close,
    and action anatomy.
  - Added support for toast types, appearances, promise toasts, updates,
    persistent toasts, duration, max visible toasts, page-idle pausing, custom
    rendering, positions, and overlap stacks.
  - Added token recipe styles for toast viewport placement, default layout,
    enter/exit motion, overlap expansion, width constraints, and stacked z-index
    ordering.
  - Added Toast documentation, API tables, and demos.

- [#62](https://github.com/turkishtechnology/takeoff-v2/pull/62)
  [`d9eed3b`](https://github.com/turkishtechnology/takeoff-v2/commit/d9eed3b19fa9ac2a11cc7d3809adc6c172261a1e)
  Thanks [@pinaryalcinduran](https://github.com/pinaryalcinduran)! - Refine
  tooltip styles

- [#97](https://github.com/turkishtechnology/takeoff-v2/pull/97)
  [`39000d2`](https://github.com/turkishtechnology/takeoff-v2/commit/39000d2fda272e631550604f2389187a78ea1091)
  Thanks [@pinaryalcinduran](https://github.com/pinaryalcinduran)! - Create
  label component

- [#93](https://github.com/turkishtechnology/takeoff-v2/pull/93)
  [`1363a3b`](https://github.com/turkishtechnology/takeoff-v2/commit/1363a3b5273cac88f3582b3f14269c7d75a52612)
  Thanks [@pinaryalcinduran](https://github.com/pinaryalcinduran)! - Set tk-font

## 0.1.2

### Patch Changes

- 415e689: Refresh release to recover the `latest` dist-tag.

  The 0.1.1 release stalled in an inconsistent state: the auto-snapshot step
  published `0.1.1` (instead of `0.1.1-next-<sha>`) to the `next` dist-tag, and
  when the Version Packages PR for 0.1.1 was merged the stable publish was
  skipped with "version 0.1.1 is already published." That left `latest` pointing
  at `0.1.0` while `next` pointed at `0.1.1`.

  This bump publishes both packages as `0.1.2` and restores `latest` to the
  intended head. No source changes since 0.1.1 — the published artifact for
  0.1.2 is byte-equivalent to the 0.1.1 already on `next`.

## 0.1.1

### Patch Changes

- 5e186be: Remove `width: fit-content`, `max-width: 100%`, and the
  `&[data-full-width]` escape hatch from the `.tk-button` recipe. The default
  `display: inline-flex` already shrink-to-fits like a native `<button>`, so the
  explicit declarations only served to override consumer-supplied width
  utilities (e.g. Tailwind `w-full`) when the recipe stylesheet loaded after
  them in the cascade.

  The `data-full-width` attribute was a workaround inherited from takeoff-ui's
  Web Component era, where Shadow DOM isolation made consumer CSS unreachable.
  In react-spar consumers style buttons directly with class names or inline
  styles, so the attribute had no remaining purpose and is also removed from the
  data-attribute vocabulary doc.

  No DOM API changes — `<Button>` does not gain or lose any prop.

## 0.1.0

### Patch Changes

- 90eff3d: Catch up the published package with the form-primitive token recipes
  that have been accumulating in the repo since `0.1.0-beta.0`. Bumps the
  prerelease counter from `beta.0` to `beta.1`.

  New recipe stylesheets:
  - `_checkbox.scss` — Checkbox + Indicator parts, state matrix.
  - `_radio.scss` — Radio compound, including selected/disabled.
  - `_switch.scss` — Switch with size + variant tokens.
  - `_field.scss` — Field wrapper for labelled inputs.
  - `_input.scss` — Input compound styles wired to the new Field.
  - `_popover.scss` — Popover surface + Header + Description.
  - `_drawer.scss` — Drawer surface.
  - `_tooltip.scss` — Tooltip surface + Provider.
  - `_badge.scss` — Badge surface.
  - `_select.scss` — Select recipe added in this batch, plus a follow-up
    refinement that aligns panel + items with the Figma dropdown token family
    (`--dropdown-items-basic-*`, layered `Effect1-Default-Sm` shadow,
    `--background-lightest` hover).

  Token additions are additive — no existing tokens were removed or renamed.
  Consumers on `0.1.0-beta.0` see the new variables but never the absence of an
  old one.
