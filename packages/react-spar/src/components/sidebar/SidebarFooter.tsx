import type { ElementType } from 'react';
import { useSidebarContext } from '@turkish-technology/spar';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { SidebarFooterBase } from './base';
import { useSidebarOwnContext } from './context';
import { DEFAULT_BAND_TYPE } from './defaults';
import type { SidebarFooterProps } from './types';

export const SidebarFooter = <T extends ElementType = 'div'>(props: SidebarFooterProps<T>) => {
  const theme = useComponentTheme('SidebarFooter');
  useSidebarOwnContext('Sidebar.Footer');
  const { collapsed } = useSidebarContext();
  const { rootAttrs, rest } = composeRootAttrs(SidebarFooterBase, props as SidebarFooterProps<'div'>, theme, {
    stateAttrs: ({ type = DEFAULT_BAND_TYPE }) => ({ 'data-type': type }),
  });
  const { as, type: _type, children, ref, ...native } = rest;
  const Component = as ?? 'div';

  return (
    <Component {...native} ref={ref} {...rootAttrs}>
      {typeof children === 'function' ? children({ collapsed }) : children}
    </Component>
  );
};

SidebarFooter.displayName = 'Sidebar.Footer';
