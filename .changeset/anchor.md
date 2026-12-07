---
'@takeoff-ui/react-spar': minor
'@takeoff-design/tokens': minor
'@turkish-technology/spar': minor
---

Add `Anchor`, an in-page table of contents that follows the scroll position: the
link of the section in view is highlighted and carries
`aria-current="location"`, and a press scrolls smoothly to its section.

- `Anchor.Link` points at a section with a fragment `href`; `disabled`,
  `startContent` / `endContent` for an icon or a count.
- `Anchor.Group` nests the links of sub-sections, indented and one text step
  smaller; the current-section bar stays on the root track.
- `size` (`small` / `base` / `large`) and `placement` (`start` / `end`, the side
  of the track and the bar).
- `offset` sets the activation line (e.g. under a sticky header), `bounds` its
  tolerance, `getContainer` the scroll container, `scrollBehavior` and
  `hashMode` (`push` / `replace` / `none`) the press. `value` / `defaultValue` /
  `onValueChange` report or control the current section.

`@turkish-technology/spar` adds the headless `Anchor` / `AnchorLink` primitive
(also at `@turkish-technology/spar/anchor`): the scroll spy, the press (scroll,
focus, hash), the controlled or uncontrolled current section and
`useAnchorContext().scrollTo`. `@takeoff-design/tokens` ships the `tk-anchor`
recipe.
