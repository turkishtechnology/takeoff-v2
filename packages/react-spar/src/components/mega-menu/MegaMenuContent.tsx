import type { ElementType } from 'react';
import { MegaMenuContent as SparMegaMenuContent } from '@turkish-technology/spar';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { MegaMenuContentBase } from './base';
import { useMegaMenuOwnContext } from './context';
import type { MegaMenuContentProps } from './types';

export const MegaMenuContent = <T extends ElementType = 'div'>(props: MegaMenuContentProps<T>) => {
  const theme = useComponentTheme('MegaMenuContent');
  useMegaMenuOwnContext('MegaMenu.Content');

  const { rootAttrs, rest } = composeRootAttrs(MegaMenuContentBase, props as MegaMenuContentProps<'div'>, theme);
  const { children, ref, ...sparProps } = rest;

  return (
    <SparMegaMenuContent {...sparProps} ref={ref} {...rootAttrs}>
      {children}
    </SparMegaMenuContent>
  );
};

MegaMenuContent.displayName = 'MegaMenu.Content';
