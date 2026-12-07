import type { ElementType } from 'react';
import { AnchorLink as SparAnchorLink } from '@turkish-technology/spar';

import { useSlots, composeRootAttrs, isRenderableNode } from '../../core';
import { useComponentTheme } from '../../provider';

import { AnchorLinkBase } from './base';
import { useAnchorOwnContext } from './context';
import type { AnchorLinkProps, AnchorLinkSlot } from './types';

export const AnchorLink = <T extends ElementType = 'a'>(props: AnchorLinkProps<T>) => {
  const theme = useComponentTheme('AnchorLink');
  const slot = useSlots(AnchorLinkBase, theme, props);
  useAnchorOwnContext('Anchor.Link');

  // `aria-current` / `data-active` / `data-disabled` come from Spar.
  const { rootAttrs, rest } = composeRootAttrs<AnchorLinkProps, AnchorLinkSlot>(AnchorLinkBase, props as AnchorLinkProps<'a'>, theme);
  const { startContent, endContent, children, ref, ...sparProps } = rest;

  const itemSlotAttrs = slot('item');
  const contentSlotAttrs = slot('content');
  const labelSlotAttrs = slot('label');

  return (
    <li {...itemSlotAttrs}>
      <SparAnchorLink {...sparProps} ref={ref} {...rootAttrs}>
        {isRenderableNode(startContent) && (
          <span {...contentSlotAttrs} aria-hidden="true">
            {startContent}
          </span>
        )}
        <span {...labelSlotAttrs}>{children}</span>
        {isRenderableNode(endContent) && (
          <span {...contentSlotAttrs} aria-hidden="true">
            {endContent}
          </span>
        )}
      </SparAnchorLink>
    </li>
  );
};

AnchorLink.displayName = 'Anchor.Link';
