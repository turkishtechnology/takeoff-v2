import type { ElementType } from 'react';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { MegaMenuGroupBase } from './base';
import { useMegaMenuOwnContext } from './context';
import type { MegaMenuGroupProps } from './types';

export const MegaMenuGroup = <T extends ElementType = 'div'>(props: MegaMenuGroupProps<T>) => {
  const theme = useComponentTheme('MegaMenuGroup');
  // Read for the boundary only: rendering outside <MegaMenu> throws.
  useMegaMenuOwnContext('MegaMenu.Group');

  const { rootAttrs, rest } = composeRootAttrs(MegaMenuGroupBase, props as MegaMenuGroupProps<'div'>, theme);
  const { as, children, ref, ...domProps } = rest;
  const Component = (as ?? 'div') as ElementType;

  return (
    <Component {...domProps} ref={ref} {...rootAttrs}>
      {children}
    </Component>
  );
};

MegaMenuGroup.displayName = 'MegaMenu.Group';
