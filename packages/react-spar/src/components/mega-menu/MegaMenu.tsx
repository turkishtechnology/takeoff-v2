import { useMemo, type ElementType } from 'react';
import { MegaMenu as SparMegaMenu } from '@turkish-technology/spar';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { MegaMenuBase } from './base';
import { MegaMenuProvider } from './context';
import { DEFAULT_SIZE } from './defaults';
import type { MegaMenuProps } from './types';

export const MegaMenu = <T extends ElementType = 'div'>(props: MegaMenuProps<T>) => {
  const theme = useComponentTheme('MegaMenu');

  // `data-state` / `data-orientation` / `data-disabled` are Spar's; the
  // wrapper owns only the visual `size` hook.
  const { rootAttrs, rest } = composeRootAttrs(MegaMenuBase, props as MegaMenuProps<'div'>, theme, {
    stateAttrs: ({ size = DEFAULT_SIZE }) => ({ 'data-size': size }),
  });
  const { size = DEFAULT_SIZE, children, ref, ...sparProps } = rest;

  const contextValue = useMemo(() => ({ size }), [size]);

  return (
    <MegaMenuProvider value={contextValue}>
      <SparMegaMenu {...sparProps} ref={ref} {...rootAttrs}>
        {children}
      </SparMegaMenu>
    </MegaMenuProvider>
  );
};

MegaMenu.displayName = 'MegaMenu';
