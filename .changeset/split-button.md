---
'@takeoff-ui/react-spar': minor
'@takeoff-design/tokens': minor
---

Add `SplitButton`: a main action joined to a menu toggle that opens related
secondary actions, following the Takeoff Design System "Split Button" design.

- `SplitButton.Action` is a Takeoff `Button` (`startContent` / `endContent`,
  `loading`, `disabled`, `as`); `SplitButton.Trigger` is the icon-only menu
  toggle; `SplitButton.Content` is the menu panel (aligned to the group's end).
  `SplitButton.Item` / `.Group` / `.Label` / `.Separator` / `.Viewport` are
  Dropdown's parts.
- `variant`, `appearance` (`filled` / `outlined` / `filledLight`), `size`
  (`small` / `base` / `large`) and `type` (`basic` / `divided` / `relaxed`, the
  design's combination types) on the root, shared by both halves.
- `disabled` on the root disables both halves; `disabled` on the action or the
  toggle disables only that half.
- `triggerLabel` names the toggle (default "More options"); `open` /
  `defaultOpen` / `onOpenChange`, `modal` and `closeOnSelect` control the menu.
