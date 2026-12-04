import type { ElementType } from 'react';
import { AnchorLink as SparAnchorLink } from '@turkish-technology/spar';

import { buildSlotAttrs, composeRootAttrs, isRenderableNode } from '../../core';
import { useComponentTheme } from '../../provider';

import { AnchorLinkBase } from './base';
import { useAnchorOwnContext } from './context';
import type { AnchorLinkProps, AnchorLinkSlot } from './types';

export const AnchorLink = <T extends ElementType = 'a'>(props: AnchorLinkProps<T>) => {
  const theme = useComponentTheme('AnchorLink');
  useAnchorOwnContext('Anchor.Link');

  // `aria-current` / `data-active` / `data-disabled` come from Spar.
  const { rootAttrs, rest } = composeRootAttrs<AnchorLinkProps, AnchorLinkSlot>(AnchorLinkBase, props as AnchorLinkProps<'a'>, theme);
  const { startContent, endContent, children, ref, ...sparProps } = rest;

  const layers = {
    themeSlotProps: theme?.slotProps,
    themeClassNames: theme?.classNames,
    instanceSlotProps: props.slotProps,
    instanceClassNames: props.classNames,
  };
  const itemSlotAttrs = buildSlotAttrs(AnchorLinkBase.getSlotProps('item'), 'item' as AnchorLinkSlot, layers);
  const contentSlotAttrs = buildSlotAttrs(AnchorLinkBase.getSlotProps('content'), 'content' as AnchorLinkSlot, layers);
  const labelSlotAttrs = buildSlotAttrs(AnchorLinkBase.getSlotProps('label'), 'label' as AnchorLinkSlot, layers);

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
