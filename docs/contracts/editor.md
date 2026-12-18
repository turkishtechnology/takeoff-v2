# Editor contract

General rules:
[Component Authoring Contract](../component-authoring-contract.md).
Data-attribute rules:
[Data Attribute Vocabulary](../../packages/react-spar/docs/data-attribute-vocabulary.md).

## Sources inspected

| Layer              | File                                                                                                                  | Symbols                                        |
| ------------------ | --------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| takeoff-ui Core    | v1 `TkEditor` (migration gap list only; source not in repo)                                                           | `TkEditor`                                     |
| Spar primitive     | none (react-enhancement)                                                                                              | -                                              |
| react-spar wrapper | `packages/react-spar/src/components/editor/Editor.tsx`                                                                | `Editor`                                       |
| Third-party engine | `@tiptap/react`, `@tiptap/starter-kit`, `@tiptap/extension-{table,image,text-align,text-style}`, `@tiptap/extensions` | `useEditor`, `EditorContent`, `useEditorState` |

## Behavior ownership

| Behavior                                           | Owner                | Reason                                                                                                                     |
| -------------------------------------------------- | -------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Document model, commands, undo/redo, keyboard, IME | Tiptap (ProseMirror) | Third-party engine (Table/TanStack, Calendar/react-day-picker precedent). Moving it into Spar would change the public API. |
| Toolbar, URL bar, source mode, labels, theming     | react-spar wrapper   | Visual wrapping and domain state; Spar has no rich-text primitive.                                                         |

Archetype: `react-enhancement`. No Spar change is required.

**Entry.** Editor ships from `@takeoff-ui/react-spar/editor` (manifest
`"entry": "editor"`), not the root entry, and Tiptap is an optional peer
dependency. Reasons and the threshold for future heavy components are in
[ADR 0005](../adr/0005-heavy-components-ship-from-sub-paths.md).

## Public API

| API                                                                | Kind | Decision        | Reason                                                                                                                                                                                                                                                                                                                                                                                           |
| ------------------------------------------------------------------ | ---- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `value` / `defaultValue`                                           | prop | HTML string     | Engine types stay internal; HTML is the interchange format.                                                                                                                                                                                                                                                                                                                                      |
| `onValueChange(html)`                                              | prop | Public          | Spar naming (`onValueChange`). Empty document reports `''`.                                                                                                                                                                                                                                                                                                                                      |
| `placeholder`, `readOnly`, `disabled`, `invalid`, `hideSource`     | prop | Public          | `readOnly` hides the toolbar; `hideSource` removes the HTML source button. `disabled`, `invalid` and `readOnly` fall back to the surrounding `Field` (`useOptionalFieldContext`), which also supplies the label, description and error ids.                                                                                                                                                      |
| `maxLength`, `showCounter`                                         | prop | Public          | Character limit (CharacterCount) and the counter; the counter defaults to on when `maxLength` is set. The limit guards typing and pasting only: content that arrives from `value` or the source view is never dropped (it shows as `10/5` and can be trimmed). `placeholder` and `maxLength` may change after mount.                                                                             |
| `name`                                                             | prop | Public          | Hidden input carrying the current HTML; disabled with the editor. Form reset is not handled.                                                                                                                                                                                                                                                                                                     |
| `isImageSourceAllowed`                                             | prop | Public          | Predicate for image sources (panel, `value`, source view, paste). Default allows all, so existing content is unchanged.                                                                                                                                                                                                                                                                          |
| `embedHosts`                                                       | prop | Public          | Opt-in iframe embed (entries are normalised: bare hosts only, a dev warning for the rest; sandbox needs scripts + same-origin, so the docs warn against listing own or user-content hosts). The `embed` node is in the schema only when the list is non-empty; iframes off the list are dropped while parsing (value, source view, paste), not just refused in the panel. https only, sandboxed. |
| `showFullscreen`                                                   | prop | Public          | Opt-in full screen button (browser Fullscreen API; fallback is a fixed `role=dialog aria-modal` with a Tab trap, body scroll locked, Escape leaves).                                                                                                                                                                                                                                             |
| `headerType`                                                       | prop | Public          | Toolbar surface from the Figma text-editor-header: basic, light, dark, primary.                                                                                                                                                                                                                                                                                                                  |
| `fontFamilies`, `fontSizes`, `defaultFontSize`, `colors`, `emojis` | prop | Public          | Toolbar choices. The first family and `defaultFontSize` leave the text unstyled.                                                                                                                                                                                                                                                                                                                 |
| `labels`                                                           | prop | Public          | Every visible and accessible string, English defaults in `defaults.ts`.                                                                                                                                                                                                                                                                                                                          |
| `classNames`, `slotProps`, `ref`                                   | prop | Public          | Standard slot model. Slots: root, toolbar, typography, select, operation, group, segment, panel, panelItem, urlBar, urlInput, body, content, counter, source.                                                                                                                                                                                                                                    |
| Tiptap `Editor`, extensions, commands                              | -    | **Not exposed** | A Tiptap major upgrade must not be a react-spar breaking change. Extension points can be added later, additively.                                                                                                                                                                                                                                                                                |

## Accessibility and links

- The toolbar is a roving-tabindex composite: one tab stop, arrows (flipped in
  RTL), Home and End.
- Panels close on Escape and return focus to the button that opened them;
  swatches are named (`labels.colorNames`, hex as fallback); images take a
  description (`labels.imageAlt`).
- Incoming and added links get `rel="noopener noreferrer"`; `target` is kept
  only as `_blank` (`prepareHtml` in `sanitize.ts`, applied to initial content,
  `value`, the source view and paste).
- Inside a table the toolbar offers row, column and table tools.

## HTML source mode

The source button swaps the editing area for a plain textarea holding
`editor.getHTML()`. Switching back parses the text through the editor schema.
The schema is the allow-list: unsupported tags and attributes (scripts, event
handlers, unknown elements) are dropped, so what returns through `onValueChange`
is normalised, not byte-identical to what was typed. Apps that need arbitrary
HTML preserved need custom Tiptap nodes, which this component does not offer
yet.

## Text direction

Root and editing area follow `dir` (prop, else provider direction, else `auto`).
The recipe uses logical properties only. Alignment uses `start` (default,
unset), `center` and `end`, so it mirrors in RTL. Code blocks and the source
textarea stay `ltr`.

## SSR

The editing area is created on the client (`immediatelyRender: false`). The
server render contains the root and an empty content wrapper, with no hydration
mismatch.

## Data attributes

- `data-slot` on every slot.
- `data-readonly`, `data-disabled`, `data-invalid` (presence, root): existing
  vocabulary (Slider, Input).
- `data-header-type` (`basic` | `light` | `dark` | `primary`, root, always
  present): toolbar surface, from Figma `text-editor-header`.
- `data-mirror` (presence, segment): direction-bearing glyphs that flip in RTL.
- `data-kind` (`color` | `emoji` | `reset`, panel item) and `data-width`
  (`family` | `size`, select): wrapper-owned hooks for sizing and look.
- Tiptap/ProseMirror owns the attributes inside the content area
  (`.ProseMirror`, `data-placeholder`); they are not mirrored (rule 7).
- Toolbar toggle state is `aria-pressed` on the segment button.
