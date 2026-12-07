---
'@takeoff-ui/react-spar': minor
'@takeoff-design/tokens': minor
---

Add `Sign`, a compact status icon in a coloured box, following the Takeoff Figma
design. `variant` covers the `info` / `success` / `warning` / `danger` statuses
(each with a default icon) and twelve palette colours for a custom icon passed
as children; `appearance` (`filled` | `filledLight` | `light` | `outlined` |
`outlinedLight`), `size` (`xxsmall` … `xxlarge`, 16–64px) and `rounded` shape
the box. A sign is decorative by default and becomes `role="img"` when given an
`aria-label`.

`@takeoff-design/tokens` ships the `tk-sign` recipe on the existing `sign`
component tokens.
