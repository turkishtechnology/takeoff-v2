import type { ElementType } from 'react';
import { TreeGroup as SparTreeGroup } from '@turkish-technology/spar';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { TreeViewGroupBase } from './base';
import { useTreeViewOwnContext } from './context';
import type { TreeViewGroupProps } from './types';

export const TreeViewGroup = <T extends ElementType = 'ul'>(props: TreeViewGroupProps<T>) => {
  const theme = useComponentTheme('TreeViewGroup');
  useTreeViewOwnContext('TreeView.Group');

  // `role="group"`, `hidden` while collapsed and `data-state` are Spar's.
  const { rootAttrs, rest } = composeRootAttrs(TreeViewGroupBase, props as TreeViewGroupProps<'ul'>, theme);
  const { children, ref, ...sparProps } = rest;

  return (
    <SparTreeGroup {...sparProps} ref={ref} {...rootAttrs}>
      {children}
    </SparTreeGroup>
  );
};

TreeViewGroup.displayName = 'TreeView.Group';
