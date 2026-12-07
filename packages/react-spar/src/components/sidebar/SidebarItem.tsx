import type { ElementType } from 'react';
import { SidebarItem as SparSidebarItem } from '@turkish-technology/spar';

import { buildSlotAttrs, composeRootAttrs, isRenderableNode } from '../../core';
import { useComponentTheme } from '../../provider';

import { SidebarItemBase } from './base';
import { useSidebarOwnContext } from './context';
import type { SidebarItemProps } from './types';

export const SidebarItem = <T extends ElementType = 'a'>(props: SidebarItemProps<T>) => {
  const theme = useComponentTheme('SidebarItem');
  useSidebarOwnContext('Sidebar.Item');
  const { rootAttrs, rest } = composeRootAttrs(SidebarItemBase, props as SidebarItemProps<'a'>, theme);
  const { startContent, endContent, children, ref, ...spar } = rest;

  const layers = {
    themeSlotProps: theme?.slotProps,
    themeClassNames: theme?.classNames,
    instanceSlotProps: props.slotProps,
    instanceClassNames: props.classNames,
  };

  return (
    <SparSidebarItem {...spar} ref={ref} {...rootAttrs}>
      {isRenderableNode(startContent) && <span {...buildSlotAttrs(SidebarItemBase.getSlotProps('startContent'), 'startContent', layers)}>{startContent}</span>}
      <span {...buildSlotAttrs(SidebarItemBase.getSlotProps('label'), 'label', layers)}>{children}</span>
      {isRenderableNode(endContent) && <span {...buildSlotAttrs(SidebarItemBase.getSlotProps('endContent'), 'endContent', layers)}>{endContent}</span>}
    </SparSidebarItem>
  );
};

SidebarItem.displayName = 'Sidebar.Item';
