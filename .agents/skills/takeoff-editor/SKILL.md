---
name: takeoff-editor
description:
  Use the Editor component from @takeoff-ui/react-spar for rich text editing
  with a toolbar and an HTML source mode. Use whenever building, importing,
  styling, or fixing a rich text editor in a Takeoff / Spar React app.
---

# Editor — @takeoff-ui/react-spar

Rich text editor built on Tiptap. HTML in (`value`), HTML out (`onValueChange`).
Toolbar (Figma text-editor-header): font family and size, text colour, bold,
italic, underline, strike, lists, start/center/end/justify, emoji, image URL,
link; extra groups for H1–H3, code block, table, undo/redo and an **HTML**
source toggle. Put it inside `Field` for label, supporting text and error.

**Install:** `Editor` is exported from `@takeoff-ui/react-spar/editor`, not the
root. Tiptap is an optional peer:
`npm install @tiptap/react @tiptap/pm @tiptap/starter-kit @tiptap/extensions @tiptap/extension-table @tiptap/extension-image @tiptap/extension-text-align @tiptap/extension-text-style @tiptap/extension-subscript @tiptap/extension-superscript`.

**When to use:** long-form formatted content. For plain text use `Input` with
`as="textarea"`. Import `@tiptap/*` only for the advanced props (`extensions`,
custom toolbar buttons, `onEditorReady`); they follow the installed Tiptap
major. Everything else is HTML in, HTML out.

## Quick start

```tsx
import { Editor } from '@takeoff-ui/react-spar/editor';

const [html, setHtml] = useState('<p>Hello</p>');

<Editor value={html} onValueChange={setHtml} placeholder="Write…" />;
```

`Editor` is compound. Without children it renders the default toolbar and
content. Pass the parts to choose, configure or reorder them:

```tsx
import { Editor, defaultEditorTools } from '@takeoff-ui/react-spar/editor';

<Editor value={html} onValueChange={setHtml} maxLength={500}>
  <Editor.Toolbar
    headerType="dark"
    tools={[['bold', 'italic'], ['link'], ['fullscreen']]}
  />
  <Editor.Content>
    <Editor.Counter />
  </Editor.Content>
</Editor>;
```

- No toolbar: leave `Editor.Toolbar` out. No counter: leave `Editor.Counter`
  out. Toolbar under the text: put it after `Editor.Content`.
- Default tools plus full screen:
  `tools={[...defaultEditorTools, ['fullscreen']]}`.
- No HTML source button: a `tools` list without `'source'`.

## Key props

| Prop                   | Type                                  | Default       | Notes                                                                                                                                    |
| ---------------------- | ------------------------------------- | ------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `value`                | `string`                              | —             | Controlled HTML.                                                                                                                         |
| `defaultValue`         | `string`                              | —             | Uncontrolled initial HTML.                                                                                                               |
| `onValueChange`        | `(html: string) => void`              | —             | Normalised HTML; `''` when empty.                                                                                                        |
| `placeholder`          | `string`                              | `''`          | Shown while empty.                                                                                                                       |
| `readOnly`             | `boolean`                             | `false`       | Hides the toolbar, blocks editing. Falls back to `Field`.                                                                                |
| `disabled`             | `boolean`                             | `false`       | Disables editor and toolbar. Falls back to `Field`.                                                                                      |
| `invalid`              | `boolean`                             | `false`       | Error border. Falls back to `Field`.                                                                                                     |
| `maxLength`            | `number`                              | —             | Character limit. The default composition then shows the counter.                                                                         |
| `name`                 | `string`                              | —             | Renders a hidden input with the HTML, so the editor posts with a native form.                                                            |
| `isImageSourceAllowed` | `(src: string) => boolean`            | allow all     | Refuses image sources in the image panel, `value`, the source view and pasted HTML.                                                      |
| `embedHosts`           | `string[]`                            | —             | Allows embeds and makes the `embed` tool appear; only `https` iframes from these hosts (subdomains match) are kept.                      |
| `extensions`           | `EditorExtension[]`                   | —             | Extra Tiptap extensions, added after the built-in ones. Keep the array's extensions stable; adding or removing one rebuilds the editor.  |
| `onEditorReady`        | `(editor: EditorInstance) => void`    | —             | Tiptap instance, for a toolbar of your own (leave `Editor.Toolbar` out) or imperative commands.                                          |
| `labels`               | `EditorLabels`                        | English       | Override every visible/accessible string (bold, toolbar, apply, …).                                                                      |
| `dir`                  | `'ltr' \| 'rtl'`                      | provider      | Text direction; alignment mirrors.                                                                                                       |
| `children`             | `ReactNode`                           | default parts | `Editor.Toolbar`, `Editor.Content`, `Editor.Counter` in the order they should appear.                                                    |
| `classNames`           | `Partial<Record<EditorSlot, string>>` | —             | Slots: root, toolbar, typography, select, operation, group, segment, panel, panelItem, urlBar, urlInput, body, content, counter, source. |
| `slotProps`            | `SlotPropsMap<EditorSlot>`            | —             | Per-slot HTML attributes and styles.                                                                                                     |

## `Editor.Toolbar` props

| Prop               | Type                                        | Default              | Notes                                                                                                                                                                                                                              |
| ------------------ | ------------------------------------------- | -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `headerType`       | `'basic' \| 'light' \| 'dark' \| 'primary'` | `'basic'`            | Toolbar surface.                                                                                                                                                                                                                   |
| `tools`            | `EditorTools`                               | `defaultEditorTools` | Groups of tool names (`[['bold', 'italic'], ['link']]`) or custom buttons `{ id, label, icon, onSelect(editor), isActive?, isDisabled? }`. Only hides buttons: shortcuts and pasted markup still work. `embed` needs `embedHosts`. |
| `fontFamilies`     | `string[]`                                  | 5 fonts              | First entry is the default (unstyled). `fontSizes`, `defaultFontSize` likewise.                                                                                                                                                    |
| `colors`           | `string[]`                                  | 10 colours           | Text colour swatches.                                                                                                                                                                                                              |
| `backgroundColors` | `string[]`                                  | light fills          | Swatches for highlight and table-cell colour (light fills so dark text stays readable).                                                                                                                                            |
| `emojis`           | `string[]`                                  | 20 emoji             | Emoji offered by the emoji button.                                                                                                                                                                                                 |

`Editor.Toolbar`, `Editor.Content` and `Editor.Counter` also take `className`,
`style` and native attributes for their own element.

## Gotchas

- HTML is parsed through the editor schema in both directions: unsupported
  tags/attributes (scripts, `onclick`, unknown elements) are dropped. Output is
  normalised, not byte-identical to input.
- The editing area mounts on the client; SSR renders an empty frame.

## Source

- Docs: `apps/docs/docs/components/editor.mdx`
- Component: `packages/react-spar/src/components/editor/`

## Behaviour to know

- Keyboard: the toolbar is one tab stop; arrows, Home and End move inside it;
  Escape closes a panel and returns focus to its button.
- Links always get `rel="noopener noreferrer"`; `target` survives only as
  `_blank`.
- Inside a table the toolbar shows row/column/table tools.
- `maxLength` guards typing and pasting; over-limit `value` is shown (`10/5`),
  never dropped.
- Sanitise stored HTML on the server before printing it elsewhere.
- Also edits background colour, sub/superscript, indent (40px steps; nests list
  items) and table cell colour/width; incoming `background-color`,
  `padding-left`, cell `width` survive.
