import type { ElementType } from 'react';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { MegaMenuMediaBase } from './base';
import { useMegaMenuOwnContext } from './context';
import { DEFAULT_MEDIA_PLACEMENT } from './defaults';
import type { MegaMenuMediaProps } from './types';

export const MegaMenuMedia = <T extends ElementType = 'div'>(props: MegaMenuMediaProps<T>) => {
  const theme = useComponentTheme('MegaMenuMedia');
  // Read for the boundary only: rendering outside <MegaMenu> throws.
  useMegaMenuOwnContext('MegaMenu.Media');

  const { rootAttrs, rest } = composeRootAttrs(MegaMenuMediaBase, props as MegaMenuMediaProps<'div'>, theme, {
    stateAttrs: ({ placement = DEFAULT_MEDIA_PLACEMENT }) => ({ 'data-placement': placement }),
  });
  const { as, placement: _placement, children, ref, ...domProps } = rest;
  const Component = (as ?? 'div') as ElementType;

  return (
    <Component {...domProps} ref={ref} {...rootAttrs}>
      {children}
    </Component>
  );
};

MegaMenuMedia.displayName = 'MegaMenu.Media';
