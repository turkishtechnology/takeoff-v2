import type { ElementType } from 'react';
import { HeaderNavLink as SparHeaderNavLink } from '@turkish-technology/spar';

import { buildSlotAttrs, composeRootAttrs, isRenderableNode } from '../../core';
import { useComponentTheme } from '../../provider';

import { HeaderNavLinkBase } from './base';
import { useHeaderOwnContext } from './context';
import type { HeaderNavLinkProps, HeaderNavLinkSlot } from './types';

export const HeaderNavLink = <T extends ElementType = 'a'>(props: HeaderNavLinkProps<T>) => {
  const theme = useComponentTheme('HeaderNavLink');
  useHeaderOwnContext('Header.NavLink');

  // `aria-current` / `data-active` come from Spar's `active`.
  const { rootAttrs, rest } = composeRootAttrs<HeaderNavLinkProps, HeaderNavLinkSlot>(HeaderNavLinkBase, props as HeaderNavLinkProps<'a'>, theme);
  const { startContent, endContent, children, ref, ...sparProps } = rest;

  const layers = {
    themeSlotProps: theme?.slotProps,
    themeClassNames: theme?.classNames,
    instanceSlotProps: props.slotProps,
    instanceClassNames: props.classNames,
  };
  const contentSlotAttrs = buildSlotAttrs(HeaderNavLinkBase.getSlotProps('content'), 'content' as HeaderNavLinkSlot, layers);
  const labelSlotAttrs = buildSlotAttrs(HeaderNavLinkBase.getSlotProps('label'), 'label' as HeaderNavLinkSlot, layers);

  return (
    <SparHeaderNavLink {...sparProps} ref={ref} {...rootAttrs}>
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
    </SparHeaderNavLink>
  );
};

HeaderNavLink.displayName = 'Header.NavLink';
