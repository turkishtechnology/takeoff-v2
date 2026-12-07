import type { ElementType } from 'react';
import { Tabs as SparTabs } from '@turkish-technology/spar';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { MegaMenuTabsBase } from './base';
import { useMegaMenuOwnContext } from './context';
import type { MegaMenuTabsProps } from './types';

export const MegaMenuTabs = <T extends ElementType = 'div'>(props: MegaMenuTabsProps<T>) => {
  const theme = useComponentTheme('MegaMenuTabs');
  useMegaMenuOwnContext('MegaMenu.Tabs');

  const { rootAttrs, rest } = composeRootAttrs(MegaMenuTabsBase, props as MegaMenuTabsProps<'div'>, theme);
  const { children, ref, ...sparProps } = rest;

  return (
    // Categories are a vertical side list that follows focus (and hover).
    <SparTabs {...sparProps} orientation="vertical" activationMode="automatic" ref={ref} {...rootAttrs}>
      {children}
    </SparTabs>
  );
};

MegaMenuTabs.displayName = 'MegaMenu.Tabs';
