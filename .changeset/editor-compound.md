---
'@takeoff-ui/react-spar': minor
'@takeoff-design/tokens': minor
---

Editor is now a compound component, with a customisable toolbar, custom Tiptap
extensions and new toolbar icons.

**Breaking (Editor only).** `Editor` gained the parts `Editor.Toolbar`,
`Editor.Content` and `Editor.Counter`. Used without children it still renders
the default toolbar and content. The props that only concerned the toolbar left
the root:

- `headerType`, `fontFamilies`, `fontSizes`, `defaultFontSize`, `colors`,
  `backgroundColors`, `emojis` are now props of `Editor.Toolbar`.
- `hideSource` is gone: pass `Editor.Toolbar` a `tools` list without `'source'`.
- `showFullscreen` is gone: list `'fullscreen'` in `tools`, for example
  `tools={[...defaultEditorTools, ['fullscreen']]}`.
- `showCounter` is gone: render `Editor.Counter` where you want the count. The
  default editor shows it when `maxLength` is set.
- `data-header-type` moved from the root to the toolbar element. The tokens CSS
  follows, so update `@takeoff-design/tokens` together with react-spar.

```tsx
<Editor value={html} onValueChange={setHtml} maxLength={500}>
  <Editor.Toolbar headerType="dark" tools={[['bold', 'italic'], ['link']]} />
  <Editor.Content>
    <Editor.Counter />
  </Editor.Content>
</Editor>
```

**New.**

- `Editor.Toolbar` `tools` chooses which controls are shown and in which order
  (groups of built-in tool names), and accepts custom buttons
  (`{ id, label, icon, onSelect, isActive, isDisabled }`). Leave the part out
  for an editor without a toolbar, or put it after `Editor.Content`.
- `extensions` adds your own Tiptap extensions after the built-in ones.
- `onEditorReady` hands out the Tiptap editor instance, for a toolbar rendered
  outside the editor or imperative commands.
- `defaultEditorTools` is exported, to extend or reorder the default toolbar.
- The toolbar icons are the Material Icons (Round) glyphs the Figma editor
  header is drawn with, in place of the hand-drawn stand-ins.

New types: `EditorToolbarProps`, `EditorContentProps`, `EditorCounterProps`,
`EditorTools`, `EditorToolbarItem`, `EditorToolbarTool`,
`EditorToolbarCustomItem`, `EditorInstance`, `EditorExtension`. `extensions`,
custom buttons and `onEditorReady` follow the installed Tiptap major.
