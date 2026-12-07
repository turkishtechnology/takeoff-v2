import type { ElementType } from 'react';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { TreeViewItemLabelBase } from './base';
import { useTreeViewOwnContext } from './context';
import type { TreeViewItemLabelProps } from './types';

export const TreeViewItemLabel = <T extends ElementType = 'span'>(props: TreeViewItemLabelProps<T>) => {
  const theme = useComponentTheme('TreeViewItemLabel');
  useTreeViewOwnContext('TreeView.ItemLabel');

  const Component = (props.as ?? 'span') as ElementType;
  const { rootAttrs, rest } = composeRootAttrs(TreeViewItemLabelBase, props as TreeViewItemLabelProps<'span'>, theme);
  const { as: _as, children, ref, ...rendered } = rest;

  return (
    <Component {...rendered} ref={ref} {...rootAttrs}>
      {children}
    </Component>
  );
};

TreeViewItemLabel.displayName = 'TreeView.ItemLabel';
