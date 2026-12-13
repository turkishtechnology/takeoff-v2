---
name: takeoff-editor
description:
  Use the Editor component from @takeoff-ui/react-spar for rich text editing
  with a toolbar and an HTML source mode. Use whenever building, importing,
  styling, or fixing a rich text editor in a Takeoff / Spar React app.
---

# Editor — @takeoff-ui/react-spar

Rich text editor built on Tiptap. HTML in (`value`), HTML out (`onValueChange`).
Toolbar: undo/redo, bold, italic, underline, strike, H1–H3, lists, code block,
alignment, link, image URL, table, and an **HTML** source toggle.

**Install:** `Editor` is exported from `@takeoff-ui/react-spar/editor`, not the
root. Tiptap is an optional peer:
`npm install @tiptap/react @tiptap/pm @tiptap/starter-kit @tiptap/extensions @tiptap/extension-table @tiptap/extension-image @tiptap/extension-text-align`.

**When to use:** long-form formatted content. For plain text use `Input` with
`as="textarea"`. Do not import `@tiptap/*` yourself; the Tiptap API is not part
of the public surface.

## Quick start

```tsx
import { Editor } from '@takeoff-ui/react-spar/editor';

const [html, setHtml] = useState('<p>Hello</p>');

<Editor value={html} onValueChange={setHtml} placeholder="Write…" />;
```

## Key props

| Prop            | Type                                  | Default  | Notes                                                                                 |
| --------------- | ------------------------------------- | -------- | ------------------------------------------------------------------------------------- |
| `value`         | `string`                              | —        | Controlled HTML.                                                                      |
| `defaultValue`  | `string`                              | —        | Uncontrolled initial HTML.                                                            |
| `onValueChange` | `(html: string) => void`              | —        | Normalised HTML; `''` when empty.                                                     |
| `placeholder`   | `string`                              | `''`     | Shown while empty.                                                                    |
| `readOnly`      | `boolean`                             | `false`  | Hides the toolbar, blocks editing.                                                    |
| `hideSource`    | `boolean`                             | `false`  | Removes the HTML source button.                                                       |
| `labels`        | `EditorLabels`                        | English  | Override every visible/accessible string (bold, toolbar, apply, …).                   |
| `dir`           | `'ltr' \| 'rtl'`                      | provider | Text direction; alignment mirrors.                                                    |
| `classNames`    | `Partial<Record<EditorSlot, string>>` | —        | Slots: root, toolbar, toolbarGroup, toolbarButton, urlBar, urlInput, content, source. |
| `slotProps`     | `SlotPropsMap<EditorSlot>`            | —        | Per-slot HTML attributes and styles.                                                  |

## Gotchas

- HTML is parsed through the editor schema in both directions: unsupported
  tags/attributes (scripts, `onclick`, unknown elements) are dropped. Output is
  normalised, not byte-identical to input.
- The editing area mounts on the client; SSR renders an empty frame.

## Source

- Docs: `apps/docs/docs/components/editor.mdx`
- Component: `packages/react-spar/src/components/editor/`
