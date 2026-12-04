import type { ElementType } from 'react';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { MegaMenuDescriptionBase } from './base';
import { useMegaMenuOwnContext } from './context';
import type { MegaMenuDescriptionProps } from './types';

export const MegaMenuDescription = <T extends ElementType = 'span'>(props: MegaMenuDescriptionProps<T>) => {
  const theme = useComponentTheme('MegaMenuDescription');
  // Read for the boundary only: rendering outside <MegaMenu> throws.
  useMegaMenuOwnContext('MegaMenu.Description');

  const { rootAttrs, rest } = composeRootAttrs(MegaMenuDescriptionBase, props as MegaMenuDescriptionProps<'span'>, theme);
  const { as, children, ref, ...domProps } = rest;
  const Component = (as ?? 'span') as ElementType;

  return (
    <Component {...domProps} ref={ref} {...rootAttrs}>
      {children}
    </Component>
  );
};

MegaMenuDescription.displayName = 'MegaMenu.Description';
