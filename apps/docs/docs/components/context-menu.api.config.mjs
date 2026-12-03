/**
 * API table source-of-truth for the ContextMenu docs page.
 *
 * Picked up by `apps/docs/scripts/generate-api-mdx.mjs`, which rewrites the
 * API block of the sibling `context-menu.mdx` whenever this file or
 * `packages/react-spar/src/components/context-menu/types.ts` changes.
 * The item parts are Dropdown's; their tables live on the Dropdown page.
 */

const contextMenuTypesFile = 'packages/react-spar/src/components/context-menu/types.ts';
const sparContextMenuDocsUrl = 'https://v2.takeoffui.com/headless/docs/Components/ContextMenu';

const rootDataAttribute = {
  attribute: 'data-slot="root"',
  appliedWhen: 'Always',
  purpose: 'Stable selector for wrapper styling on the root slot.',
};

export default {
  components: [
    {
      sourceFile: contextMenuTypesFile,
      typeName: 'ContextMenuProps',
      displayName: 'ContextMenu',
      headingBase: 'context-menu',
      prependPropNames: ['children'],
      skipPropNames: [],
      sparDocsUrl: sparContextMenuDocsUrl,
      sparDocsLabel: 'Spar ContextMenu docs',
    },
    {
      sourceFile: contextMenuTypesFile,
      typeName: 'ContextMenuTriggerProps',
      displayName: 'ContextMenu.Trigger',
      headingBase: 'context-menu-trigger',
      prependPropNames: ['children'],
      appendPropNames: ['className'],
      skipPropNames: ['ref'],
      dataAttributes: [
        rootDataAttribute,
        {
          attribute: 'data-state',
          appliedWhen: 'Always',
          purpose: '`open` while the menu is open, else `closed`. Emitted by Spar.',
        },
        {
          attribute: 'data-disabled',
          appliedWhen: 'When `disabled` is true on the root.',
          purpose: 'The area does not open the menu. Emitted by Spar.',
        },
      ],
    },
    {
      sourceFile: contextMenuTypesFile,
      typeName: 'ContextMenuContentProps',
      displayName: 'ContextMenu.Content',
      headingBase: 'context-menu-content',
      prependPropNames: ['children'],
      appendPropNames: ['className'],
      skipPropNames: ['ref'],
      dataAttributes: [
        rootDataAttribute,
        {
          attribute: 'data-size',
          appliedWhen: 'Always',
          purpose: 'Reflects the resolved `ContextMenu.size` for menu item sizing.',
        },
        {
          attribute: 'data-side',
          appliedWhen: 'Always',
          purpose: 'The side of the anchor point the panel was placed on after collision handling. Emitted by Spar.',
        },
      ],
    },
  ],
};
