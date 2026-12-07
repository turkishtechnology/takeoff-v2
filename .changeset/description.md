---
'@takeoff-ui/react-spar': minor
'@takeoff-design/tokens': minor
---

Add `Description`, a read-only list of label/value pairs for detail pages,
following the Takeoff Figma design. It renders a semantic `<dl>`:
`Description.Item` groups a `Description.Label` (`<dt>`, with an optional
leading `icon`) and a `Description.Value` (`<dd>`). `type` lines the values up
(`aligned`) or puts them right after their labels (`unaligned`), `columns` (1–4)
flows the items into a grid that collapses to one column below 32rem of its own
width, `orientation` stacks a value under its label (on the root or one item),
and `separator` sets the text after each label (`:` by default).

`@takeoff-design/tokens` ships the `tk-description` recipe on the existing
`description` component tokens.
