---
'@takeoff-ui/react-spar': minor
'@takeoff-design/tokens': minor
---

Add `EmptyState`, the block shown where content is missing — a search with no
results, a list with nothing in it yet. Compose `EmptyState.Icon`,
`EmptyState.Title`, `EmptyState.Description` and `EmptyState.Actions`; `type`
(`basic` | `light` | `divided` | `dark` | `primary`) picks the surface and
`size` (`small` | `base`) the scale, following the Takeoff Figma design.

`@takeoff-design/tokens` ships the `tk-empty-state-*` recipe on the existing
`empty-state` component tokens.
