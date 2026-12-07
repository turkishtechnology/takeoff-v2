import type { ElementType } from 'react';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { MegaMenuSidebarBase } from './base';
import { useMegaMenuOwnContext } from './context';
import { DEFAULT_SURFACE_VARIANT } from './defaults';
import type { MegaMenuSidebarProps } from './types';

export const MegaMenuSidebar = <T extends ElementType = 'div'>(props: MegaMenuSidebarProps<T>) => {
  const theme = useComponentTheme('MegaMenuSidebar');
  // Read for the boundary only: rendering outside <MegaMenu> throws.
  useMegaMenuOwnContext('MegaMenu.Sidebar');

  const { rootAttrs, rest } = composeRootAttrs(MegaMenuSidebarBase, props as MegaMenuSidebarProps<'div'>, theme, {
    stateAttrs: ({ variant = DEFAULT_SURFACE_VARIANT }) => ({ 'data-variant': variant }),
  });
  const { as, variant: _variant, children, ref, ...domProps } = rest;
  const Component = (as ?? 'div') as ElementType;

  return (
    <Component {...domProps} ref={ref} {...rootAttrs}>
      {children}
    </Component>
  );
};

MegaMenuSidebar.displayName = 'MegaMenu.Sidebar';
