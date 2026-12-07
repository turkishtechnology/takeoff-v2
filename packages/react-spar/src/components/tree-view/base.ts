import { createComponentBase } from '../../core';

import type {
  TreeViewGroupProps,
  TreeViewItemContentProps,
  TreeViewItemContentSlot,
  TreeViewItemIconProps,
  TreeViewItemLabelProps,
  TreeViewItemProps,
  TreeViewProps,
} from './types';

// @archetype inherited — wraps SparTree (role="tree", expansion / selection /
// checkbox state, keyboard). The takeoff layer owns `tk-tree-view` and the
// `size` / `type` / `showPointer` hooks.
export const TreeViewBase = createComponentBase<TreeViewProps, 'root'>({
  name: 'TreeView',
  slots: ['root'] as const,
  classes: { root: 'tk-tree-view' },
});

// @archetype inherited — wraps SparTreeItem (the focusable treeitem).
export const TreeViewItemBase = createComponentBase<TreeViewItemProps, 'root'>({
  name: 'TreeViewItem',
  slots: ['root'] as const,
  classes: { root: 'tk-tree-view-item' },
});

// @archetype inherited — wraps SparTreeItemContent (the pressable row).
// `indicator` wraps SparTreeItemIndicator and `checkbox` wraps
// SparTreeItemCheckbox (both inherited, internal decorative slots);
// `spinner` and `checkboxIcon` are react-enhancement glyph holders.
export const TreeViewItemContentBase = createComponentBase<TreeViewItemContentProps, TreeViewItemContentSlot>({
  name: 'TreeViewItemContent',
  slots: ['root', 'indicator', 'spinner', 'checkbox', 'checkboxIcon'] as const,
  classes: {
    root: 'tk-tree-view-item-content',
    indicator: 'tk-tree-view-item-indicator',
    spinner: 'tk-tree-view-item-spinner',
    checkbox: 'tk-tree-view-item-checkbox',
    checkboxIcon: 'tk-tree-view-item-checkbox-icon',
  },
});

// @archetype react-enhancement — decorative item icon, no Spar counterpart.
export const TreeViewItemIconBase = createComponentBase<TreeViewItemIconProps, 'root'>({
  name: 'TreeViewItemIcon',
  slots: ['root'] as const,
  classes: { root: 'tk-tree-view-item-icon' },
});

// @archetype react-enhancement — item text, no Spar counterpart.
export const TreeViewItemLabelBase = createComponentBase<TreeViewItemLabelProps, 'root'>({
  name: 'TreeViewItemLabel',
  slots: ['root'] as const,
  classes: { root: 'tk-tree-view-item-label' },
});

// @archetype inherited — wraps SparTreeGroup (role="group", hidden while collapsed).
export const TreeViewGroupBase = createComponentBase<TreeViewGroupProps, 'root'>({
  name: 'TreeViewGroup',
  slots: ['root'] as const,
  classes: { root: 'tk-tree-view-group' },
});
