import type { ElementType } from 'react';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { MegaMenuGridBase } from './base';
import { useMegaMenuOwnContext } from './context';
import { DEFAULT_GRID_COLUMNS } from './defaults';
import type { MegaMenuGridProps } from './types';

export const MegaMenuGrid = <T extends ElementType = 'div'>(props: MegaMenuGridProps<T>) => {
  const theme = useComponentTheme('MegaMenuGrid');
  // Read for the boundary only: rendering outside <MegaMenu> throws.
  useMegaMenuOwnContext('MegaMenu.Grid');

  const { rootAttrs, rest } = composeRootAttrs(MegaMenuGridBase, props as MegaMenuGridProps<'div'>, theme, {
    stateAttrs: ({ columns = DEFAULT_GRID_COLUMNS }) => ({ 'data-columns': String(columns) }),
  });
  const { as, columns: _columns, children, ref, ...domProps } = rest;
  const Component = (as ?? 'div') as ElementType;

  return (
    <Component {...domProps} ref={ref} {...rootAttrs}>
      {children}
    </Component>
  );
};

MegaMenuGrid.displayName = 'MegaMenu.Grid';
