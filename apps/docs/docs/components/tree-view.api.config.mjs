/**
 * API table source-of-truth for the TreeView docs page.
 *
 * Picked up by `apps/docs/scripts/generate-api-mdx.mjs`, which rewrites the
 * API block of the sibling `tree-view.mdx` whenever this file or
 * `packages/react-spar/src/components/tree-view/types.ts` changes.
 */

const treeViewTypesFile = 'packages/react-spar/src/components/tree-view/types.ts';

const rootDataAttribute = {
  attribute: 'data-slot="root"',
  appliedWhen: 'Always',
  purpose: 'Stable selector for wrapper styling on the root slot.',
};

const part = (typeName, displayName, headingBase, dataAttributes = []) => ({
  sourceFile: treeViewTypesFile,
  typeName,
  displayName,
  headingBase,
  prependPropNames: ['children'],
  appendPropNames: ['className'],
  skipPropNames: ['ref'],
  dataAttributes: [rootDataAttribute, ...dataAttributes],
});

export default {
  components: [
    part('TreeViewProps', 'TreeView', 'tree-view', [
      { attribute: 'data-size', appliedWhen: 'Always', purpose: 'Reflects `size`; sets row padding, text and icon size.' },
      { attribute: 'data-type', appliedWhen: 'Always', purpose: 'Reflects `type` (container treatment).' },
      { attribute: 'data-pointer', appliedWhen: 'When `showPointer` is true.', purpose: 'Selected rows draw the brand bar.' },
      { attribute: 'data-disabled', appliedWhen: 'When `disabled` is true.', purpose: 'Every item is disabled. Emitted by Spar.' },
    ]),
    part('TreeViewItemProps', 'TreeView.Item', 'tree-view-item', [
      { attribute: 'data-state', appliedWhen: 'On branches.', purpose: '`open` while expanded, else `closed`. Emitted by Spar.' },
      { attribute: 'data-selected', appliedWhen: 'When selected.', purpose: 'Selected row treatment. Emitted by Spar.' },
      { attribute: 'data-checked', appliedWhen: 'When checked (checkable trees).', purpose: 'Emitted by Spar.' },
      { attribute: 'data-indeterminate', appliedWhen: 'When some descendants are checked.', purpose: 'Emitted by Spar.' },
      { attribute: 'data-disabled', appliedWhen: 'When the item or an ancestor is disabled.', purpose: 'Emitted by Spar.' },
      { attribute: 'data-loading', appliedWhen: 'While `onLoadChildren` is pending.', purpose: 'Shows the spinner. Emitted by Spar.' },
    ]),
    part('TreeViewItemContentProps', 'TreeView.ItemContent', 'tree-view-item-content', [
      { attribute: 'data-disabled', appliedWhen: 'When the item is disabled.', purpose: 'Emitted by Spar.' },
    ]),
    part('TreeViewItemIconProps', 'TreeView.ItemIcon', 'tree-view-item-icon'),
    part('TreeViewItemLabelProps', 'TreeView.ItemLabel', 'tree-view-item-label'),
    part('TreeViewGroupProps', 'TreeView.Group', 'tree-view-group', [
      { attribute: 'data-state', appliedWhen: 'Always', purpose: '`open` while the parent is expanded, else `closed` (and `hidden`). Emitted by Spar.' },
    ]),
  ],
};
