/**
 * API table source-of-truth for the Editor docs page.
 *
 * Picked up by `apps/docs/scripts/generate-api-mdx.mjs`, which rewrites the
 * sibling `editor.mdx` page whenever this file or
 * `packages/react-spar/src/components/editor/types.ts` changes.
 */

const editorTypesFile = 'packages/react-spar/src/components/editor/types.ts';

const dataSlot = slot => ({
  attribute: `data-slot="${slot}"`,
  appliedWhen: 'Always',
  purpose: `Stable selector for the ${slot} slot.`,
});

export default {
  typeDefinitions: {
    EditorTools:
      '(EditorToolbarTool | { id: string; label: string; icon: React.ReactNode; onSelect: (editor: EditorInstance) => void; isActive?: (editor: EditorInstance) => boolean; isDisabled?: (editor: EditorInstance) => boolean })[][] — groups of built-in tool names or custom buttons',
    EditorInstance: "Tiptap's Editor instance (the Editor type of @tiptap/react)",
    AnyExtension: 'A Tiptap extension, node or mark (the AnyExtension type of @tiptap/react), exported as EditorExtension',
  },
  components: [
    {
      sourceFile: editorTypesFile,
      typeName: 'EditorProps',
      displayName: 'Editor',
      headingBase: 'editor',
      appendPropNames: ['className'],
      skipPropNames: ['ref'],
      propOverrides: {
        children: { type: 'React.ReactNode' },
        className: {
          type: 'string',
          description: 'Appends custom classes to the root slot.',
        },
      },
      dataAttributes: [
        dataSlot('root'),
        { attribute: 'data-readonly', appliedWhen: 'readOnly is set', purpose: 'Marks a read-only editor (toolbar hidden).' },
        { attribute: 'data-disabled', appliedWhen: 'disabled is set', purpose: 'Marks a disabled editor.' },
        { attribute: 'data-invalid', appliedWhen: 'invalid is set', purpose: 'Marks an invalid editor (error border).' },
      ],
    },
    {
      sourceFile: editorTypesFile,
      typeName: 'EditorToolbarProps',
      displayName: 'Editor.Toolbar',
      headingBase: 'editor-toolbar',
      appendPropNames: ['className'],
      skipPropNames: ['ref'],
      propOverrides: {
        className: { type: 'string', description: 'Appends custom classes to the toolbar element.' },
      },
      dataAttributes: [
        { attribute: 'data-header-type', appliedWhen: 'Always', purpose: 'Toolbar surface: basic, light, dark or primary.' },
        dataSlot('toolbar'),
        dataSlot('typography'),
        dataSlot('select'),
        dataSlot('operation'),
        dataSlot('group'),
        dataSlot('segment'),
        dataSlot('panel'),
        dataSlot('panelItem'),
        dataSlot('urlBar'),
        dataSlot('urlInput'),
      ],
    },
    {
      sourceFile: editorTypesFile,
      typeName: 'EditorContentProps',
      displayName: 'Editor.Content',
      headingBase: 'editor-content',
      appendPropNames: ['className'],
      skipPropNames: ['ref'],
      propOverrides: {
        className: { type: 'string', description: 'Appends custom classes to the element that wraps the editing area.' },
      },
      dataAttributes: [dataSlot('body'), dataSlot('content'), dataSlot('source')],
    },
    {
      sourceFile: editorTypesFile,
      typeName: 'EditorCounterProps',
      displayName: 'Editor.Counter',
      headingBase: 'editor-counter',
      appendPropNames: ['className'],
      skipPropNames: ['ref'],
      propOverrides: {
        className: { type: 'string', description: 'Appends custom classes to the counter element.' },
      },
      dataAttributes: [dataSlot('counter')],
    },
  ],
};
