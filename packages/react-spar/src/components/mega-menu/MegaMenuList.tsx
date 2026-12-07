import type { ElementType } from 'react';
import { MegaMenuList as SparMegaMenuList } from '@turkish-technology/spar';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { MegaMenuListBase } from './base';
import { useMegaMenuOwnContext } from './context';
import type { MegaMenuListProps } from './types';

export const MegaMenuList = <T extends ElementType = 'ul'>(props: MegaMenuListProps<T>) => {
  const theme = useComponentTheme('MegaMenuList');
  useMegaMenuOwnContext('MegaMenu.List');

  const { rootAttrs, rest } = composeRootAttrs(MegaMenuListBase, props as MegaMenuListProps<'ul'>, theme);
  const { children, ref, ...sparProps } = rest;

  return (
    <SparMegaMenuList {...sparProps} ref={ref} {...rootAttrs}>
      {children}
    </SparMegaMenuList>
  );
};

MegaMenuList.displayName = 'MegaMenu.List';
