import type { ElementType } from 'react';
import { MegaMenuLink as SparMegaMenuLink } from '@turkish-technology/spar';

import { useSlots, composeRootAttrs, isRenderableNode } from '../../core';
import { useComponentTheme } from '../../provider';

import { MegaMenuLinkBase } from './base';
import { useMegaMenuOwnContext } from './context';
import type { MegaMenuLinkProps, MegaMenuLinkSlot } from './types';

export const MegaMenuLink = <T extends ElementType = 'a'>(props: MegaMenuLinkProps<T>) => {
  const theme = useComponentTheme('MegaMenuLink');
  const slot = useSlots(MegaMenuLinkBase, theme, props);
  useMegaMenuOwnContext('MegaMenu.Link');

  // `aria-current`, `aria-disabled`, `data-active` and `data-disabled` are Spar's.
  const { rootAttrs, rest } = composeRootAttrs<MegaMenuLinkProps, MegaMenuLinkSlot>(MegaMenuLinkBase, props as MegaMenuLinkProps<'a'>, theme);
  const { startContent, endContent, children, ref, ...sparProps } = rest;

  return (
    <SparMegaMenuLink {...sparProps} ref={ref} {...rootAttrs}>
      {isRenderableNode(startContent) && (
        <span {...slot('content')} data-position="start" aria-hidden="true">
          {startContent}
        </span>
      )}
      <span {...slot('body')}>{children}</span>
      {isRenderableNode(endContent) && (
        <span {...slot('content')} data-position="end">
          {endContent}
        </span>
      )}
    </SparMegaMenuLink>
  );
};

MegaMenuLink.displayName = 'MegaMenu.Link';
