import type { ElementType } from 'react';
import { ChevronLeftIconOutlinedRounded } from '@takeoff-icons/react/chevron-left';
import { ChevronRightIconOutlinedRounded } from '@takeoff-icons/react/chevron-right';
import { SidebarTrigger as SparSidebarTrigger, useSidebarContext } from '@turkish-technology/spar';

import { composeRootAttrs, isRenderableNode } from '../../core';
import { useComponentTheme } from '../../provider';
import { Button } from '../button';

import { SidebarTriggerBase } from './base';
import { useSidebarOwnContext } from './context';
import type { SidebarTriggerProps } from './types';

/**
 * Collapse / expand control: a small outlined icon-only Takeoff `Button`
 * driven by the Spar trigger. Custom children replace the chevron; `as`
 * replaces the Button.
 */
export const SidebarTrigger = <T extends ElementType = 'button'>(props: SidebarTriggerProps<T>) => {
  const theme = useComponentTheme('SidebarTrigger');
  const { labels } = useSidebarOwnContext('Sidebar.Trigger');
  const { collapsed } = useSidebarContext();
  const { rootAttrs, rest } = composeRootAttrs(SidebarTriggerBase, props as SidebarTriggerProps<'button'>, theme);
  const { as, children, ref, 'aria-label': ariaLabel, ...triggerProps } = rest;

  const hasCustomChildren = typeof children === 'function' || isRenderableNode(children);
  const name = ariaLabel ?? (hasCustomChildren ? undefined : collapsed ? labels.expand : labels.collapse);
  const glyph = collapsed ? <ChevronRightIconOutlinedRounded /> : <ChevronLeftIconOutlinedRounded />;
  const buttonProps = as ? {} : { size: 'small' as const, variant: 'neutral' as const, appearance: 'outlined' as const, startContent: hasCustomChildren ? undefined : glyph };

  return (
    <SparSidebarTrigger as={(as ?? Button) as ElementType} {...buttonProps} {...triggerProps} aria-label={name} {...rootAttrs} ref={ref}>
      {children}
    </SparSidebarTrigger>
  );
};

SidebarTrigger.displayName = 'Sidebar.Trigger';
