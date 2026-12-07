---
'@takeoff-ui/react-spar': minor
'@takeoff-design/tokens': minor
'@turkish-technology/spar': minor
---

Add `Splitter`, resizable panels separated by drag handles.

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
