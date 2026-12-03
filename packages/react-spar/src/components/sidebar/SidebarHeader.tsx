import type { ElementType } from 'react';
import { useSidebarContext } from '@turkish-technology/spar';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { SidebarHeaderBase } from './base';
import { useSidebarOwnContext } from './context';
import { DEFAULT_BAND_TYPE } from './defaults';
import type { SidebarHeaderProps } from './types';

export const SidebarHeader = <T extends ElementType = 'div'>(props: SidebarHeaderProps<T>) => {
  const theme = useComponentTheme('SidebarHeader');
  useSidebarOwnContext('Sidebar.Header');
  const { collapsed } = useSidebarContext();
  const { rootAttrs, rest } = composeRootAttrs(SidebarHeaderBase, props as SidebarHeaderProps<'div'>, theme, {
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

SidebarHeader.displayName = 'Sidebar.Header';
