---
'@takeoff-ui/react-spar': minor
---

Editor: the toolbar can now be customised and the editor extended.

- `toolbar` chooses which controls are shown and in which order (groups of
  built-in tool names), accepts custom buttons
  (`{ id, label, icon, onSelect, isActive, isDisabled }`), and `toolbar={false}`
  renders none. Without the prop the toolbar is unchanged.
- `extensions` adds your own Tiptap extensions after the built-in ones.
- `onEditorReady` hands out the Tiptap editor instance, for a toolbar rendered
  outside the editor or imperative commands.

New types: `EditorToolbar`, `EditorToolbarItem`, `EditorToolbarTool`,
`EditorToolbarCustomItem`, `EditorInstance`, `EditorExtension`. The three props
follow the installed Tiptap major.
