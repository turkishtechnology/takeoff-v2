import type { ElementType } from 'react';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { TreeViewItemIconBase } from './base';
import { useTreeViewOwnContext } from './context';
import type { TreeViewItemIconProps } from './types';

export const TreeViewItemIcon = <T extends ElementType = 'span'>(props: TreeViewItemIconProps<T>) => {
  const theme = useComponentTheme('TreeViewItemIcon');
  useTreeViewOwnContext('TreeView.ItemIcon');

  const Component = (props.as ?? 'span') as ElementType;
  const { rootAttrs, rest } = composeRootAttrs(TreeViewItemIconBase, props as TreeViewItemIconProps<'span'>, theme);
  const { as: _as, children, ref, ...rendered } = rest;

  // Decorative: the label names the item. Layered after `rootAttrs` so slot
  // props cannot expose the glyph to assistive technology.
  return (
    <Component {...rendered} ref={ref} {...rootAttrs} aria-hidden="true">
      {children}
    </Component>
  );
};

TreeViewItemIcon.displayName = 'TreeView.ItemIcon';
