/**
 * API table source-of-truth for the SplitButton docs page.
 *
 * Picked up by `apps/docs/scripts/generate-api-mdx.mjs`, which rewrites the
 * API block of the sibling `split-button.mdx` whenever this file or
 * `packages/react-spar/src/components/split-button/types.ts` changes.
 * The item parts are Dropdown's; their tables live on the Dropdown page.
 */

const splitButtonTypesFile = 'packages/react-spar/src/components/split-button/types.ts';
const sparDropdownMenuDocsUrl = 'https://v2.takeoffui.com/headless/docs/Components/DropdownMenu';

const rootDataAttribute = {
  attribute: 'data-slot="root"',
  appliedWhen: 'Always',
  purpose: 'Stable selector for wrapper styling on the root slot.',
};

const halfDataAttributes = [
  rootDataAttribute,
  {
    attribute: 'data-variant',
    appliedWhen: 'Always',
    purpose: 'The group `variant`; Button recipe colour.',
  },
  {
    attribute: 'data-type',
    appliedWhen: 'Always',
    purpose: 'The group `appearance` (Button vocabulary).',
  },
  {
    attribute: 'data-size',
    appliedWhen: 'Always',
    purpose: 'The group `size`.',
  },
  {
    attribute: 'data-disabled',
    appliedWhen: 'When the half or the root is disabled.',
    purpose: 'Disabled styling. Emitted by Spar.',
  },
];

export default {
  components: [
    {
      sourceFile: splitButtonTypesFile,
      typeName: 'SplitButtonProps',
      displayName: 'SplitButton',
      headingBase: 'split-button',
      prependPropNames: ['children'],
      appendPropNames: ['className'],
      skipPropNames: ['ref'],
      sparDocsUrl: sparDropdownMenuDocsUrl,
      sparDocsLabel: 'Spar DropdownMenu docs',
      dataAttributes: [
        rootDataAttribute,
        {
          attribute: 'data-variant',
          appliedWhen: 'Always',
          purpose: 'Resolved `variant`; picks the `basic` divider colour.',
        },
        {
          attribute: 'data-appearance',
          appliedWhen: 'Always',
          purpose: 'Resolved `appearance`; outlined halves share one border in `basic`.',
        },
        {
          attribute: 'data-size',
          appliedWhen: 'Always',
          purpose: 'Resolved `size`.',
        },
        {
          attribute: 'data-type',
          appliedWhen: 'Always',
          purpose: 'Resolved combination `type`: `basic`, `divided` or `relaxed`.',
        },
        {
          attribute: 'data-disabled',
          appliedWhen: 'When `disabled` is true.',
          purpose: 'Both halves are disabled.',
        },
      ],
    },
    {
      sourceFile: splitButtonTypesFile,
      typeName: 'SplitButtonActionProps',
      displayName: 'SplitButton.Action',
      headingBase: 'split-button-action',
      prependPropNames: ['children'],
      appendPropNames: ['className'],
      skipPropNames: ['ref'],
      dataAttributes: [
        ...halfDataAttributes,
        {
          attribute: 'data-loading',
          appliedWhen: 'When `loading` is true.',
          purpose: 'Shows the spinner and blocks activation.',
        },
      ],
    },
    {
      sourceFile: splitButtonTypesFile,
      typeName: 'SplitButtonTriggerProps',
      displayName: 'SplitButton.Trigger',
      headingBase: 'split-button-trigger',
      prependPropNames: ['children'],
      appendPropNames: ['className'],
      skipPropNames: ['ref'],
      dataAttributes: [
        ...halfDataAttributes,
        {
          attribute: 'data-icon-only',
          appliedWhen: 'Always',
          purpose: 'Square icon-only padding (Button vocabulary).',
        },
        {
          attribute: 'data-state',
          appliedWhen: 'Always',
          purpose: '`open` while the menu is open, else `closed`. Emitted by Spar.',
        },
      ],
    },
    {
      sourceFile: splitButtonTypesFile,
      typeName: 'SplitButtonContentProps',
      displayName: 'SplitButton.Content',
      headingBase: 'split-button-content',
      prependPropNames: ['children'],
      appendPropNames: ['className'],
      skipPropNames: ['ref'],
      dataAttributes: [
        rootDataAttribute,
        {
          attribute: 'data-size',
          appliedWhen: 'Always',
          purpose: 'Reflects the resolved `SplitButton.size` for menu item sizing.',
        },
        {
          attribute: 'data-side',
          appliedWhen: 'Always',
          purpose: 'The side of the toggle the panel was placed on after collision handling. Emitted by Spar.',
        },
      ],
    },
  ],
};
