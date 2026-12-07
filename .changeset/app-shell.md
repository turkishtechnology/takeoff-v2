---
'@takeoff-ui/react-spar': minor
'@takeoff-design/tokens': minor
---

Add `AppShell`, the frame of an application page: it places a `Header`, a
`Sidebar` and the main content on a grid.

- `layout`: `header` (the header spans the width, the sidebar sits under it) or
  `sidebar` (the sidebar spans the height, the header sits beside it).
- The page scrolls; `AppShell.Header` sticks at the top and `AppShell.Sidebar`
  sticks under it, offset by the measured header height
  (`--tk-app-shell-header-height`).
- Below 905px of viewport width the sidebar opens as a start-edge `Drawer` from
  `AppShell.SidebarTrigger` (`sidebarOpen` / `defaultSidebarOpen` /
  `onSidebarOpenChange`). Escape, the overlay, a link press or widening the
  window closes it.
- `AppShell.Main` is the `<main>` landmark; a "Skip to main content" link jumps
  to it. Strings are customizable through `labels`.

`@takeoff-design/tokens` ships the `tk-app-shell` recipe, and `tk-button` no
longer delays `visibility` in its `transition: all`: a Button inside a closed
`Drawer` panel was still hidden when the panel opened, so the panel's open focus
skipped it.
