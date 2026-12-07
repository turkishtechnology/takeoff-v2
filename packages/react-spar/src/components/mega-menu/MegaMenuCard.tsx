import type { ElementType } from 'react';

import { useSlots, composeRootAttrs, isRenderableNode } from '../../core';
import { useComponentTheme } from '../../provider';

import { MegaMenuCardBase } from './base';
import { useMegaMenuOwnContext } from './context';
import type { MegaMenuCardProps, MegaMenuCardSlot } from './types';

export const MegaMenuCard = <T extends ElementType = 'a'>(props: MegaMenuCardProps<T>) => {
  const theme = useComponentTheme('MegaMenuCard');
  const slot = useSlots(MegaMenuCardBase, theme, props);
  useMegaMenuOwnContext('MegaMenu.Card');

  const { rootAttrs, rest } = composeRootAttrs<MegaMenuCardProps, MegaMenuCardSlot>(MegaMenuCardBase, props as MegaMenuCardProps<'a'>, theme);
  const { as, image, children, ref, ...domProps } = rest;
  const Component = (as ?? 'a') as ElementType;

  return (
    <Component {...domProps} ref={ref} {...rootAttrs}>
      {isRenderableNode(image) && (
        <span {...slot('image')} aria-hidden="true">
          {image}
        </span>
      )}
      <span {...slot('body')}>{children}</span>
    </Component>
  );
};

MegaMenuCard.displayName = 'MegaMenu.Card';
