import type { ElementType } from 'react';
import { MegaMenuItem as SparMegaMenuItem } from '@turkish-technology/spar';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { MegaMenuItemBase } from './base';
import { useMegaMenuOwnContext } from './context';
import type { MegaMenuItemProps } from './types';

export const MegaMenuItem = <T extends ElementType = 'li'>(props: MegaMenuItemProps<T>) => {
  const theme = useComponentTheme('MegaMenuItem');
  useMegaMenuOwnContext('MegaMenu.Item');

  const { rootAttrs, rest } = composeRootAttrs(MegaMenuItemBase, props as MegaMenuItemProps<'li'>, theme);
  const { children, ref, ...sparProps } = rest;

  return (
    <SparMegaMenuItem {...sparProps} ref={ref} {...rootAttrs}>
      {children}
    </SparMegaMenuItem>
  );
};

MegaMenuItem.displayName = 'MegaMenu.Item';
