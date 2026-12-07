import type { ElementType } from 'react';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { MegaMenuTitleBase } from './base';
import { useMegaMenuOwnContext } from './context';
import type { MegaMenuTitleProps } from './types';

export const MegaMenuTitle = <T extends ElementType = 'div'>(props: MegaMenuTitleProps<T>) => {
  const theme = useComponentTheme('MegaMenuTitle');
  // Read for the boundary only: rendering outside <MegaMenu> throws.
  useMegaMenuOwnContext('MegaMenu.Title');

  const { rootAttrs, rest } = composeRootAttrs(MegaMenuTitleBase, props as MegaMenuTitleProps<'div'>, theme);
  const { as, children, ref, ...domProps } = rest;
  const Component = (as ?? 'div') as ElementType;

  return (
    <Component {...domProps} ref={ref} {...rootAttrs}>
      {children}
    </Component>
  );
};

MegaMenuTitle.displayName = 'MegaMenu.Title';
