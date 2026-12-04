import type { ElementType } from 'react';
import { TabsContent as SparTabsContent } from '@turkish-technology/spar';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { MegaMenuTabPanelBase } from './base';
import { useMegaMenuOwnContext } from './context';
import type { MegaMenuTabPanelProps } from './types';

export const MegaMenuTabPanel = <T extends ElementType = 'div'>(props: MegaMenuTabPanelProps<T>) => {
  const theme = useComponentTheme('MegaMenuTabPanel');
  useMegaMenuOwnContext('MegaMenu.TabPanel');

  const { rootAttrs, rest } = composeRootAttrs(MegaMenuTabPanelBase, props as MegaMenuTabPanelProps<'div'>, theme);
  const { children, ref, ...sparProps } = rest;

  return (
    <SparTabsContent {...sparProps} ref={ref} {...rootAttrs}>
      {children}
    </SparTabsContent>
  );
};

MegaMenuTabPanel.displayName = 'MegaMenu.TabPanel';
