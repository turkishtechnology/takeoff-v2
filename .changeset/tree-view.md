---
'@takeoff-ui/react-spar': minor
'@takeoff-design/tokens': minor
'@turkish-technology/spar': minor
---

Add `TreeView`, a hierarchical list following the WAI-ARIA tree pattern.

- Compose `TreeView.Item` > `TreeView.ItemContent` (`TreeView.ItemIcon`,
  `TreeView.ItemLabel`, an optional `Badge`) and nest children in
  `TreeView.Group`. The expand caret and the checkbox render on their own.
- Expansion (`expanded` / `defaultExpanded` / `onExpandedChange`), selection
  (`selectionMode` `single` / `multiple` / `none`, `value` / `defaultValue` /
  `onValueChange`) and checkboxes (`checkable`, `checked` / `defaultChecked` /
  `onCheckedChange`, `checkStrategy` `all` / `leaf` / `independent` with
  indeterminate parents).
- `toggleTrigger` (`item` / `icon`), `disabled` on the tree or an item, and lazy
  loading: an item with `hasChildren` calls `onLoadChildren(value)` when
  expanded and shows a spinner while the returned promise is pending.
- Keyboard: arrows, Home / End, Enter, Space, `*` and type-ahead; Shift+Arrow
  and Ctrl/Cmd+A in multiple mode.
- `size` (`small` / `base` / `large`), `type` (`basic` / `divided` / `light`)
  and `showPointer` (the brand bar on selected rows).

`@turkish-technology/spar` adds the headless `Tree` / `TreeItem` /
`TreeItemContent` / `TreeItemIndicator` / `TreeItemCheckbox` / `TreeGroup`
primitive (also at `@turkish-technology/spar/tree`). `@takeoff-design/tokens`
ships the `tk-tree-view` recipe.
