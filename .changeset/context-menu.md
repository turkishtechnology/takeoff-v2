---
'@turkish-technology/spar': minor
'@takeoff-ui/react-spar': minor
'@takeoff-design/tokens': minor
---

Add `ContextMenu`: an action menu opened by right-click, a touch or pen press
held for 500 ms, or Shift+F10 / the ContextMenu key inside an area, and placed
at the pointer. Pointer opening focuses the panel; keyboard opening highlights
the first item; closing returns focus to the element that had it. It shares
`Dropdown`'s keyboard model, items (`ContextMenu.Item` / `.Group` / `.Label` /
`.Separator` / `.Viewport` are `Dropdown`'s parts) and look, with a `size` scale
and a `tk-context-menu-content` panel.

Spar gains the headless `ContextMenu` primitive behind it (also at
`@turkish-technology/spar/context-menu`), built on `DropdownMenu`'s content and
items. `DropdownMenu.Content` accepts `sideOffset` (default `8`).
