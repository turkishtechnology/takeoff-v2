---
'@takeoff-ui/react-spar': minor
---

Right-to-left support. Components follow the page direction for layout, keyboard
and directional icons. Drawer `placement` and Table `sticky` accept `start` and
`end`, which follow the direction; `left` and `right` keep naming a physical
side. Calendar falls back to the provider's `dir`, then to the direction it
inherits, when its own `dir` is not set.
