import type { ElementType } from 'react';
import { AvatarFallback as SparAvatarFallback, type AvatarFallbackProps as SparAvatarFallbackProps } from '@turkish-technology/spar';

import { useSlots, composeRootAttrs, isRenderableNode } from '../../core';
import { useComponentTheme } from '../../provider';

import { AvatarFallbackBase } from './base';
import { AvatarIcon } from './AvatarIcon';
import { useAvatarOwnContext } from './context';
import type { AvatarFallbackProps } from './types';

export const AvatarFallback = <T extends ElementType = 'span'>(props: AvatarFallbackProps<T>) => {
  const theme = useComponentTheme('AvatarFallback');
  const slot = useSlots(AvatarFallbackBase, theme, props);
  const { named } = useAvatarOwnContext('Avatar.Fallback');

  const { rootAttrs, rest } = composeRootAttrs(AvatarFallbackBase, props as AvatarFallbackProps<'span'>, theme, {
    stateAttrs: () => ({ 'data-icon': isRenderableNode(props.children) ? undefined : '' }),
  });
  const { children, ref, ...sparProps } = rest;

  const content = isRenderableNode(children) ? children : <AvatarIcon {...slot('icon')} />;

  return (
    <SparAvatarFallback {...(named ? { 'aria-hidden': true } : undefined)} {...(sparProps as SparAvatarFallbackProps<'span'>)} {...rootAttrs} ref={ref}>
      {content}
    </SparAvatarFallback>
  );
};

AvatarFallback.displayName = 'Avatar.Fallback';
