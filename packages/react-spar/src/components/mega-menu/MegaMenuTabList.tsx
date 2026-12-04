import type { ElementType } from 'react';
import { TabsList as SparTabsList } from '@turkish-technology/spar';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { MegaMenuTabListBase } from './base';
import { useMegaMenuOwnContext } from './context';
import { DEFAULT_TAB_LIST_LABEL } from './defaults';
import type { MegaMenuTabListProps } from './types';

export const MegaMenuTabList = <T extends ElementType = 'div'>(props: MegaMenuTabListProps<T>) => {
  const theme = useComponentTheme('MegaMenuTabList');
  useMegaMenuOwnContext('MegaMenu.TabList');

  const { rootAttrs, rest } = composeRootAttrs(MegaMenuTabListBase, props as MegaMenuTabListProps<'div'>, theme);
  const { 'aria-label': ariaLabel, children, ref, ...sparProps } = rest;

  return (
    // An empty label falls back to the default so the tablist keeps a name.
    <SparTabsList {...sparProps} aria-label={ariaLabel || DEFAULT_TAB_LIST_LABEL} ref={ref} {...rootAttrs}>
      {children}
    </SparTabsList>
  );
};

MegaMenuTabList.displayName = 'MegaMenu.TabList';
