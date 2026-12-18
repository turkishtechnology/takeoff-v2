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
    EditorToolbar:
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
        dataSlot('body'),
        dataSlot('content'),
        dataSlot('counter'),
        dataSlot('source'),
      ],
    },
  ],
};
