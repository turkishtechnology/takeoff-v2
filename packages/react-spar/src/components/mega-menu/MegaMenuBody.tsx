import type { ElementType } from 'react';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { MegaMenuBodyBase } from './base';
import { useMegaMenuOwnContext } from './context';
import type { MegaMenuBodyProps } from './types';

export const MegaMenuBody = <T extends ElementType = 'div'>(props: MegaMenuBodyProps<T>) => {
  const theme = useComponentTheme('MegaMenuBody');
  // Read for the boundary only: rendering outside <MegaMenu> throws.
  useMegaMenuOwnContext('MegaMenu.Body');

  const { rootAttrs, rest } = composeRootAttrs(MegaMenuBodyBase, props as MegaMenuBodyProps<'div'>, theme);
  const { as, children, ref, ...domProps } = rest;
  const Component = (as ?? 'div') as ElementType;

  return (
    <Component {...domProps} ref={ref} {...rootAttrs}>
      {children}
    </Component>
  );
};

MegaMenuBody.displayName = 'MegaMenu.Body';
