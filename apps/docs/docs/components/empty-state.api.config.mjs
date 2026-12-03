/**
 * API table source-of-truth for the EmptyState docs page.
 *
 * Picked up by `apps/docs/scripts/generate-api-mdx.mjs`, which rewrites the
 * api-tables block in `empty-state.mdx` whenever this file or
 * `packages/react-spar/src/components/empty-state/types.ts` changes.
 */

const emptyStateTypesFile = 'packages/react-spar/src/components/empty-state/types.ts';

const childrenOverride = description => ({
  type: 'React.ReactNode',
  description,
});

const classNameOverride = {
  type: 'string',
  description: 'Appends custom classes to the root slot of this part.',
};

const dataSlotRoot = {
  attribute: 'data-slot="root"',
  appliedWhen: 'Always',
  purpose: 'Stable selector for wrapper styling on the root slot.',
};

const part = (typeName, displayName, headingBase, description) => ({
  sourceFile: emptyStateTypesFile,
  typeName,
  displayName,
  headingBase,
  prependPropNames: ['children'],
  appendPropNames: ['className'],
  skipPropNames: ['ref'],
  propOverrides: {
    children: childrenOverride(description),
    className: classNameOverride,
  },
  dataAttributes: [dataSlotRoot],
});

export default {
  components: [
    {
      sourceFile: emptyStateTypesFile,
      typeName: 'EmptyStateProps',
      displayName: 'EmptyState',
      headingBase: 'empty-state',
      prependPropNames: ['children'],
      appendPropNames: ['className'],
      skipPropNames: ['ref'],
      propOverrides: {
        children: childrenOverride('`EmptyState.Icon`, `EmptyState.Title`, `EmptyState.Description` and `EmptyState.Actions`, in any order.'),
        className: classNameOverride,
      },
      dataAttributes: [
        dataSlotRoot,
        {
          attribute: 'data-type',
          appliedWhen: 'Always',
          purpose: 'Reflects the resolved `type` prop (`basic` | `light` | `divided` | `dark` | `primary`).',
        },
        {
          attribute: 'data-size',
          appliedWhen: 'Always',
          purpose: 'Reflects the resolved `size` prop (`small` | `base`).',
        },
      ],
    },
    part('EmptyStateIconProps', 'EmptyState.Icon', 'empty-state-icon', 'Illustration or icon. An `svg` or `img` child fills the box. `aria-hidden` by default.'),
    part('EmptyStateTitleProps', 'EmptyState.Title', 'empty-state-title', 'Title. Pass `as="h2"` (etc.) to render a heading.'),
    part('EmptyStateDescriptionProps', 'EmptyState.Description', 'empty-state-description', 'Supporting text under the title.'),
    part('EmptyStateActionsProps', 'EmptyState.Actions', 'empty-state-actions', 'Takeoff `Button`s. A `text`-appearance Button takes its own line.'),
  ],
};
