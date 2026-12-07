/**
 * API table source-of-truth for the Popconfirm docs page.
 *
 * Picked up by `apps/docs/scripts/generate-api-mdx.mjs`, which rewrites the
 * API section of the sibling `popconfirm.mdx` whenever this file or
 * `packages/react-spar/src/components/popconfirm/types.ts` changes.
 */

const popconfirmTypesFile = 'packages/react-spar/src/components/popconfirm/types.ts';
const sparPopconfirmDocsUrl = 'https://v2.takeoffui.com/headless/docs/Components/Popconfirm';

export default {
  components: [
    {
      sourceFile: popconfirmTypesFile,
      typeName: 'PopconfirmProps',
      displayName: 'Popconfirm',
      headingBase: 'popconfirm',
      prependPropNames: ['children'],
      skipPropNames: [],
      sparDocsUrl: sparPopconfirmDocsUrl,
      sparDocsLabel: 'Spar Popconfirm docs',
    },
    {
      sourceFile: popconfirmTypesFile,
      typeName: 'PopconfirmTriggerProps',
      displayName: 'Popconfirm.Trigger',
      headingBase: 'popconfirm-trigger',
      prependPropNames: ['children'],
      appendPropNames: ['className'],
      skipPropNames: ['ref'],
      dataAttributes: [
        {
          attribute: 'data-slot="root"',
          appliedWhen: 'Always',
          purpose: 'Stable selector for the trigger.',
        },
        {
          attribute: 'data-state',
          appliedWhen: 'Always',
          purpose: '`open` / `closed` (Spar).',
        },
      ],
    },
    {
      sourceFile: popconfirmTypesFile,
      typeName: 'PopconfirmContentProps',
      displayName: 'Popconfirm.Content',
      headingBase: 'popconfirm-content',
      prependPropNames: ['children'],
      appendPropNames: ['className'],
      skipPropNames: ['ref'],
      dataAttributes: [
        {
          attribute: 'data-slot="root"',
          appliedWhen: 'Always',
          purpose: 'Stable selector for the panel.',
        },
        {
          attribute: 'data-variant',
          appliedWhen: 'Always',
          purpose: 'Reflects the resolved `variant` for theme recipe scoping.',
        },
        {
          attribute: 'data-side / data-align',
          appliedWhen: 'Always',
          purpose: 'The resolved placement (Spar).',
        },
      ],
    },
    {
      sourceFile: popconfirmTypesFile,
      typeName: 'PopconfirmIconProps',
      displayName: 'Popconfirm.Icon',
      headingBase: 'popconfirm-icon',
      prependPropNames: ['children'],
      appendPropNames: ['className'],
      skipPropNames: ['ref'],
      dataAttributes: [
        {
          attribute: 'data-slot="root"',
          appliedWhen: 'Always',
          purpose: 'Stable selector for the icon.',
        },
      ],
    },
    {
      sourceFile: popconfirmTypesFile,
      typeName: 'PopconfirmTitleProps',
      displayName: 'Popconfirm.Title',
      headingBase: 'popconfirm-title',
      prependPropNames: ['children'],
      appendPropNames: ['className'],
      skipPropNames: ['ref'],
      dataAttributes: [
        {
          attribute: 'data-slot="root"',
          appliedWhen: 'Always',
          purpose: 'Stable selector for the title.',
        },
      ],
    },
    {
      sourceFile: popconfirmTypesFile,
      typeName: 'PopconfirmDescriptionProps',
      displayName: 'Popconfirm.Description',
      headingBase: 'popconfirm-description',
      prependPropNames: ['children'],
      appendPropNames: ['className'],
      skipPropNames: ['ref'],
      dataAttributes: [
        {
          attribute: 'data-slot="root"',
          appliedWhen: 'Always',
          purpose: 'Stable selector for the description.',
        },
      ],
    },
    {
      sourceFile: popconfirmTypesFile,
      typeName: 'PopconfirmActionsProps',
      displayName: 'Popconfirm.Actions',
      headingBase: 'popconfirm-actions',
      prependPropNames: ['children'],
      appendPropNames: ['className'],
      skipPropNames: ['ref'],
      dataAttributes: [
        {
          attribute: 'data-slot="root"',
          appliedWhen: 'Always',
          purpose: 'Stable selector for the button row.',
        },
      ],
    },
    {
      sourceFile: popconfirmTypesFile,
      typeName: 'PopconfirmCancelProps',
      displayName: 'Popconfirm.Cancel',
      headingBase: 'popconfirm-cancel',
      prependPropNames: ['children'],
      appendPropNames: ['className'],
      skipPropNames: ['ref'],
      dataAttributes: [
        {
          attribute: 'data-popconfirm-cancel',
          appliedWhen: 'Always',
          purpose: 'Marks the cancel button.',
        },
      ],
    },
    {
      sourceFile: popconfirmTypesFile,
      typeName: 'PopconfirmConfirmProps',
      displayName: 'Popconfirm.Confirm',
      headingBase: 'popconfirm-confirm',
      prependPropNames: ['children'],
      appendPropNames: ['className'],
      skipPropNames: ['ref'],
      dataAttributes: [
        {
          attribute: 'data-popconfirm-confirm',
          appliedWhen: 'Always',
          purpose: 'Marks the confirm button.',
        },
        {
          attribute: 'data-loading',
          appliedWhen: 'While an async `onConfirm` is pending',
          purpose: 'Button loading state (spinner, `aria-busy`).',
        },
      ],
    },
    {
      sourceFile: popconfirmTypesFile,
      typeName: 'PopconfirmArrowProps',
      displayName: 'Popconfirm.Arrow',
      headingBase: 'popconfirm-arrow',
      appendPropNames: ['className'],
      skipPropNames: ['ref'],
      dataAttributes: [
        {
          attribute: 'data-slot="root"',
          appliedWhen: 'Always',
          purpose: 'Stable selector for the arrow.',
        },
      ],
    },
  ],
};
