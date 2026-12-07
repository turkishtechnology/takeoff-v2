import type { ElementType } from 'react';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { MegaMenuGroupTitleBase } from './base';
import { useMegaMenuOwnContext } from './context';
import { DEFAULT_SURFACE_VARIANT } from './defaults';
import type { MegaMenuGroupTitleProps } from './types';

export const MegaMenuGroupTitle = <T extends ElementType = 'div'>(props: MegaMenuGroupTitleProps<T>) => {
  const theme = useComponentTheme('MegaMenuGroupTitle');
  // Read for the boundary only: rendering outside <MegaMenu> throws.
  useMegaMenuOwnContext('MegaMenu.GroupTitle');

  const { rootAttrs, rest } = composeRootAttrs(MegaMenuGroupTitleBase, props as MegaMenuGroupTitleProps<'div'>, theme, {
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

MegaMenuGroupTitle.displayName = 'MegaMenu.GroupTitle';
