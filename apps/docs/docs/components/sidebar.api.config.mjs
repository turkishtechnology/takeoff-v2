/**
 * API table source-of-truth for the Sidebar docs page.
 *
 * Picked up by `apps/docs/scripts/generate-api-mdx.mjs`, which rewrites the
 * api-tables block in `sidebar.mdx` whenever this file or
 * `packages/react-spar/src/components/sidebar/types.ts` changes.
 */

const sidebarTypesFile = 'packages/react-spar/src/components/sidebar/types.ts';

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

const contentSlots = (...slots) =>
  slots.map(([slot, appliedWhen]) => ({
    attribute: `data-slot="${slot}"`,
    appliedWhen,
    purpose: `Stable selector for the \`${slot}\` slot.`,
  }));

const part = ({ typeName, displayName, headingBase, children, dataAttributes = [dataSlotRoot], prepend = children ? ['children'] : [] }) => ({
  sourceFile: sidebarTypesFile,
  typeName,
  displayName,
  headingBase,
  prependPropNames: prepend,
  appendPropNames: ['className'],
  skipPropNames: ['ref'],
  propOverrides: {
    ...(children ? { children: childrenOverride(children) } : {}),
    className: classNameOverride,
  },
  dataAttributes,
});

const band = (typeName, displayName, headingBase) =>
  part({
    typeName,
    displayName,
    headingBase,
    children: 'Content, or a function of `{ collapsed }`.',
    dataAttributes: [dataSlotRoot, dataType],
  });

export default {
  components: [
    part({
      typeName: 'SidebarProps',
      displayName: 'Sidebar',
      headingBase: 'sidebar',
      children: 'The sidebar parts.',
      dataAttributes: [
        dataSlotRoot,
        {
          attribute: 'data-size',
          appliedWhen: 'Always',
          purpose: 'Reflects the resolved `size` (`small` | `base` | `large`). Emitted by the wrapper.',
        },
        {
          attribute: 'data-state',
          appliedWhen: 'Always',
          purpose: '`expanded` or `collapsed`. Emitted by Spar.',
        },
        {
          attribute: 'data-collapsed',
          appliedWhen: 'While collapsed.',
          purpose: 'Theme hook for the icon rail. Emitted by Spar.',
        },
      ],
    }),
    band('SidebarHeaderProps', 'Sidebar.Header', 'sidebar-header'),
    part({
      typeName: 'SidebarTriggerProps',
      displayName: 'Sidebar.Trigger',
      headingBase: 'sidebar-trigger',
      children:
        'Replaces the default chevron, or a function of `{ collapsed }`. The accessible name stays `labels.collapse` / `labels.expand` unless children or `aria-label` are given.',
      dataAttributes: [
        dataSlotRoot,
        {
          attribute: 'data-state',
          appliedWhen: 'Always',
          purpose: '`expanded` or `collapsed`, mirroring the sidebar. Emitted by Spar.',
        },
      ],
    }),
    part({
      typeName: 'SidebarSearchProps',
      displayName: 'Sidebar.Search',
      headingBase: 'sidebar-search',
      prepend: ['children'],
    }),
    part({
      typeName: 'SidebarContentProps',
      displayName: 'Sidebar.Content',
      headingBase: 'sidebar-content',
      prepend: ['children'],
    }),
    part({
      typeName: 'SidebarGroupProps',
      displayName: 'Sidebar.Group',
      headingBase: 'sidebar-group',
      children: 'An optional `Sidebar.GroupLabel` and the items.',
    }),
    part({
      typeName: 'SidebarGroupLabelProps',
      displayName: 'Sidebar.GroupLabel',
      headingBase: 'sidebar-group-label',
      children: 'The group heading. It names the group.',
    }),
    part({
      typeName: 'SidebarItemProps',
      displayName: 'Sidebar.Item',
      headingBase: 'sidebar-item',
      prepend: ['children'],
      dataAttributes: [
        dataSlotRoot,
        ...contentSlots(['start-content', 'When `startContent` is set.'], ['label', 'Always'], ['end-content', 'When `endContent` is set.']),
        {
          attribute: 'data-current',
          appliedWhen: 'When `current` is true.',
          purpose: 'Theme hook for the current page, alongside `aria-current="page"`. Emitted by Spar.',
        },
        {
          attribute: 'data-disabled',
          appliedWhen: 'When `disabled` is true.',
          purpose: 'Theme hook for the disabled item. Emitted by Spar.',
        },
      ],
    }),
    part({
      typeName: 'SidebarSubmenuProps',
      displayName: 'Sidebar.Submenu',
      headingBase: 'sidebar-submenu',
      children: 'A `Sidebar.SubmenuTrigger` and a `Sidebar.SubmenuContent`.',
    }),
    part({
      typeName: 'SidebarSubmenuTriggerProps',
      displayName: 'Sidebar.SubmenuTrigger',
      headingBase: 'sidebar-submenu-trigger',
      prepend: ['children'],
      dataAttributes: [
        dataSlotRoot,
        ...contentSlots(['start-content', 'When `startContent` is set.'], ['label', 'Always'], ['indicator', 'Always']),
        {
          attribute: 'data-state',
          appliedWhen: 'Always',
          purpose: '`open` or `closed` (always `closed` while the sidebar is collapsed). Emitted by Spar.',
        },
        {
          attribute: 'data-disabled',
          appliedWhen: 'When the submenu is disabled.',
          purpose: 'Theme hook for the disabled trigger. Emitted by Spar.',
        },
      ],
    }),
    part({
      typeName: 'SidebarSubmenuContentProps',
      displayName: 'Sidebar.SubmenuContent',
      headingBase: 'sidebar-submenu-content',
      prepend: ['children'],
    }),
    band('SidebarFooterProps', 'Sidebar.Footer', 'sidebar-footer'),
  ],
};
