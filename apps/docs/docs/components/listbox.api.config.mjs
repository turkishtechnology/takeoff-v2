/**
 * API table source-of-truth for the Listbox docs page.
 *
 * Picked up by `apps/docs/scripts/generate-api-mdx.mjs`, which rewrites the
 * api-tables block in `listbox.mdx` whenever this file or
 * `packages/react-spar/src/components/listbox/types.ts` changes.
 */

const listboxTypesFile = 'packages/react-spar/src/components/listbox/types.ts';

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

const dataType = {
  attribute: 'data-type',
  appliedWhen: 'Always',
  purpose: 'Reflects the resolved `type` (`basic` | `divided` | `light` | `dark` | `primary`). Emitted by the wrapper.',
};

const slots = (...entries) =>
  entries.map(([slot, appliedWhen]) => ({
    attribute: `data-slot="${slot}"`,
    appliedWhen,
    purpose: `Stable selector for the \`${slot}\` slot.`,
  }));

const part = ({ typeName, displayName, headingBase, children, dataAttributes = [dataSlotRoot], prepend = children ? ['children'] : [], overrides = {} }) => ({
  sourceFile: listboxTypesFile,
  typeName,
  displayName,
  headingBase,
  prependPropNames: prepend,
  appendPropNames: ['className'],
  skipPropNames: ['ref'],
  propOverrides: {
    ...(children ? { children: childrenOverride(children) } : {}),
    className: classNameOverride,
    ...overrides,
  },
  dataAttributes,
});

export default {
  components: [
    part({
      typeName: 'ListboxProps',
      displayName: 'Listbox',
      headingBase: 'listbox',
      prepend: ['children'],
      overrides: {
        id: { type: 'string', description: 'Root id. Seeds the ids of the listbox, its label and its options.' },
      },
      dataAttributes: [
        dataSlotRoot,
        {
          attribute: 'data-size',
          appliedWhen: 'Always',
          purpose: 'Reflects the resolved `size` (`small` | `base` | `large`). Emitted by the wrapper.',
        },
        {
          attribute: 'data-invalid',
          appliedWhen: 'When `invalid` is true (or inherited from a `Field`).',
          purpose: 'Theme hook for the error border. Emitted by Spar.',
        },
        {
          attribute: 'data-disabled',
          appliedWhen: 'When `disabled` is true.',
          purpose: 'Theme hook for the disabled listbox. Emitted by Spar.',
        },
        {
          attribute: 'data-required',
          appliedWhen: 'When `required` is true.',
          purpose: 'Theme hook for a required listbox. Emitted by Spar.',
        },
      ],
    }),
    part({
      typeName: 'ListboxHeaderProps',
      displayName: 'Listbox.Header',
      headingBase: 'listbox-header',
      prepend: ['children'],
      dataAttributes: [dataSlotRoot, dataType],
    }),
    part({
      typeName: 'ListboxSubheadingProps',
      displayName: 'Listbox.Subheading',
      headingBase: 'listbox-subheading',
      prepend: ['children'],
    }),
    part({
      typeName: 'ListboxTitleProps',
      displayName: 'Listbox.Title',
      headingBase: 'listbox-title',
      prepend: ['children'],
    }),
    part({
      typeName: 'ListboxSearchProps',
      displayName: 'Listbox.Search',
      headingBase: 'listbox-search',
      dataAttributes: [dataSlotRoot, ...slots(['input', 'Always'], ['icon', 'Always']), dataType],
    }),
    part({
      typeName: 'ListboxContentProps',
      displayName: 'Listbox.Content',
      headingBase: 'listbox-content',
      prepend: ['children'],
      dataAttributes: [
        dataSlotRoot,
        {
          attribute: 'data-invalid',
          appliedWhen: 'When the listbox is invalid.',
          purpose: 'Theme hook, alongside `aria-invalid`. Emitted by Spar.',
        },
        {
          attribute: 'data-disabled',
          appliedWhen: 'When the listbox is disabled.',
          purpose: 'Theme hook, alongside `aria-disabled`. Emitted by Spar.',
        },
      ],
    }),
    part({
      typeName: 'ListboxItemProps',
      displayName: 'Listbox.Item',
      headingBase: 'listbox-item',
      prepend: ['children'],
      dataAttributes: [
        dataSlotRoot,
        ...slots(
          ['start-content', 'When `startContent` is set.'],
          ['text', 'Always'],
          ['label', 'Always'],
          ['description', 'When `description` is set.'],
          ['indicator', 'While selected.'],
        ),
        {
          attribute: 'data-variant',
          appliedWhen: 'Always',
          purpose: 'Reflects the resolved `variant` (`neutral` | `info` | `danger`). Emitted by the wrapper.',
        },
        {
          attribute: 'data-state',
          appliedWhen: 'Always',
          purpose: '`checked` or `unchecked`, alongside `aria-selected`. Emitted by Spar.',
        },
        {
          attribute: 'data-highlighted',
          appliedWhen: 'While the item is the active descendant.',
          purpose: 'Theme hook for the keyboard focus border. Emitted by Spar.',
        },
        {
          attribute: 'data-disabled',
          appliedWhen: 'When the item or the listbox is disabled.',
          purpose: 'Theme hook for the disabled item. Emitted by Spar.',
        },
      ],
    }),
    part({
      typeName: 'ListboxGroupProps',
      displayName: 'Listbox.Group',
      headingBase: 'listbox-group',
      prepend: ['children'],
    }),
    part({
      typeName: 'ListboxGroupLabelProps',
      displayName: 'Listbox.GroupLabel',
      headingBase: 'listbox-group-label',
      prepend: ['children'],
    }),
    part({
      typeName: 'ListboxSeparatorProps',
      displayName: 'Listbox.Separator',
      headingBase: 'listbox-separator',
    }),
    part({
      typeName: 'ListboxEmptyProps',
      displayName: 'Listbox.Empty',
      headingBase: 'listbox-empty',
      prepend: ['children'],
    }),
  ],
};
