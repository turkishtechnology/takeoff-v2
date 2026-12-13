# Editor contract

General rules:
[Component Authoring Contract](../component-authoring-contract.md).
Data-attribute rules:
[Data Attribute Vocabulary](../../packages/react-spar/docs/data-attribute-vocabulary.md).

## Sources inspected

| Layer              | File                                                                                                       | Symbols                                        |
| ------------------ | ---------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| takeoff-ui Core    | v1 `TkEditor` (migration gap list only; source not in repo)                                                | `TkEditor`                                     |
| Spar primitive     | none (react-enhancement)                                                                                   | -                                              |
| react-spar wrapper | `packages/react-spar/src/components/editor/Editor.tsx`                                                     | `Editor`                                       |
| Third-party engine | `@tiptap/react`, `@tiptap/starter-kit`, `@tiptap/extension-{table,image,text-align}`, `@tiptap/extensions` | `useEditor`, `EditorContent`, `useEditorState` |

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

| API                                     | Kind | Decision        | Reason                                                                                                            |
| --------------------------------------- | ---- | --------------- | ----------------------------------------------------------------------------------------------------------------- |
| `value` / `defaultValue`                | prop | HTML string     | Engine types stay internal; HTML is the interchange format.                                                       |
| `onValueChange(html)`                   | prop | Public          | Spar naming (`onValueChange`). Empty document reports `''`.                                                       |
| `placeholder`, `readOnly`, `hideSource` | prop | Public          | `readOnly` hides the toolbar. `hideSource` removes the HTML source button.                                        |
| `labels`                                | prop | Public          | Every visible and accessible string, English defaults in `defaults.ts`.                                           |
| `classNames`, `slotProps`, `ref`        | prop | Public          | Standard slot model. Slots: root, toolbar, toolbarGroup, toolbarButton, urlBar, urlInput, content, source.        |
| Tiptap `Editor`, extensions, commands   | -    | **Not exposed** | A Tiptap major upgrade must not be a react-spar breaking change. Extension points can be added later, additively. |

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
- `data-readonly` (presence, root): read-only editor. Existing vocabulary
  (Slider).
- Tiptap/ProseMirror owns the attributes inside the content area
  (`.ProseMirror`, `data-placeholder`); they are not mirrored (rule 7).
- Toolbar toggle state is `data-pressed` from `Button`.
