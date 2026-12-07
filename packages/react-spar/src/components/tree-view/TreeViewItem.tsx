import type { ElementType } from 'react';
import { TreeItem as SparTreeItem } from '@turkish-technology/spar';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { TreeViewItemBase } from './base';
import { useTreeViewOwnContext } from './context';
import type { TreeViewItemProps } from './types';

export const TreeViewItem = <T extends ElementType = 'li'>(props: TreeViewItemProps<T>) => {
  const theme = useComponentTheme('TreeViewItem');
  useTreeViewOwnContext('TreeView.Item');

  // ARIA (level, expanded, selected, checked, busy) and the `data-state` /
  // `data-selected` / `data-checked` / `data-indeterminate` / `data-disabled`
  // / `data-loading` hooks are all emitted by Spar.
  const { rootAttrs, rest } = composeRootAttrs(TreeViewItemBase, props as TreeViewItemProps<'li'>, theme);
  const { children, ref, ...sparProps } = rest;

  return (
    <SparTreeItem {...sparProps} ref={ref} {...rootAttrs}>
      {children}
    </SparTreeItem>
  );
};

TreeViewItem.displayName = 'TreeView.Item';
