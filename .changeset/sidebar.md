---
'@takeoff-ui/react-spar': minor
'@takeoff-design/tokens': minor
'@turkish-technology/spar': minor
---

Add `Sidebar`, the side navigation of an application shell.

- `Sidebar.Header` / `Sidebar.Footer` bands with a `type` (`basic`, `divided`,
  `light`, `dark`, `primary`); children may be a function of `{ collapsed }`.
- `Sidebar.Trigger` collapses the sidebar to an icon rail (`248px` → `80px`,
  overridable through `--tk-sidebar-expanded-width` /
  `--tk-sidebar-collapsed-width`). `collapsed` / `defaultCollapsed` /
  `onCollapsedChange` drive it controlled or uncontrolled.
- `Sidebar.Search`, a scrolling `Sidebar.Content`, `Sidebar.Group` with a
  `Sidebar.GroupLabel`, and `Sidebar.Item` (a link by default, `as` for a router
  link or a button) with `startContent`, `endContent`, `current` and `disabled`.
- `Sidebar.Submenu` / `Sidebar.SubmenuTrigger` / `Sidebar.SubmenuContent` for
  nested items; on the rail a submenu trigger expands the sidebar and opens it.
- Three item sizes (`small`, `base`, `large`) and `labels` for the landmark and
  trigger names.

`@turkish-technology/spar` adds the headless `Sidebar` primitive: a `<nav>`
landmark that owns the collapsed state, a trigger with `aria-expanded` /
`aria-controls`, labelled groups, items with `aria-current="page"`, Collapsible-
based submenus, and ArrowUp / ArrowDown / Home / End movement between items.
`@takeoff-design/tokens` ships the `tk-sidebar` recipe.
