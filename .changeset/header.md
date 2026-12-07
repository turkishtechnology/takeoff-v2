---
'@takeoff-ui/react-spar': minor
'@takeoff-design/tokens': minor
'@turkish-technology/spar': minor
---

Add `Header`, the top app bar: a `<header>` banner landmark with the brand, the
main navigation, search and icon actions.

- `Header.Bar` is the main row; the optional `Header.TopBar` (dark utility row)
  and `Header.SubBar` (light secondary row) sit above and below it.
- `Header.Brand`, `Header.Nav` (`variant` `basic` underline / `pill`) and
  `Header.NavLink` (`active` → `aria-current="page"`, `startContent` /
  `endContent`).
- `Header.Actions` and `Header.Action`, an icon button with an `indicator` dot,
  `rounded` and a `primary` / `info` open colour; it composes as a
  `Dropdown.Trigger` / `Popover.Trigger` via `as`, e.g. for an avatar user menu.
- `size` (`small` / `base` / `large`: 56 / 64 / 72px), `type` (`basic` /
  `distributed`, which centres the bar's middle child) and `sticky`.
- Below 1248px of header width the main navigation collapses behind
  `Header.MenuToggle` and opens as a panel under the bar. The root publishes
  `--tk-header-bar-height` for layouts.

`@turkish-technology/spar` adds the headless `Header` / `HeaderNav` /
`HeaderNavLink` / `HeaderMenuToggle` primitive (also at
`@turkish-technology/spar/header`): the menu's controlled or uncontrolled open
state, `aria-expanded` / `aria-controls`, Escape closing the menu and returning
focus to the toggle, and a link press closing an open menu (router links that
call `preventDefault()` included). `@takeoff-design/tokens` ships the
`tk-header` recipe.
