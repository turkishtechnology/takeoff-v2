import type { ElementType } from 'react';
import { ChevronBottomIconOutlinedRounded } from '@takeoff-icons/react/chevron-bottom';
import { SidebarSubmenuTrigger as SparSidebarSubmenuTrigger } from '@turkish-technology/spar';

import { useSlots, composeRootAttrs, isRenderableNode } from '../../core';
import { useComponentTheme } from '../../provider';

import { SidebarSubmenuTriggerBase } from './base';
import { useSidebarOwnContext } from './context';
import type { SidebarSubmenuTriggerProps } from './types';

/**
 * Item-like disclosure button: start content, the label (children, plain or a
 * function of `{ isOpen, disabled }`) and a chevron that turns while open.
 */
export const SidebarSubmenuTrigger = <T extends ElementType = 'button'>(props: SidebarSubmenuTriggerProps<T>) => {
  const theme = useComponentTheme('SidebarSubmenuTrigger');
  const slot = useSlots(SidebarSubmenuTriggerBase, theme, props);
  useSidebarOwnContext('Sidebar.SubmenuTrigger');
  const { rootAttrs, rest } = composeRootAttrs(SidebarSubmenuTriggerBase, props as SidebarSubmenuTriggerProps<'button'>, theme);
  const { startContent, children, ref, ...spar } = rest;

  return (
    <SparSidebarSubmenuTrigger {...spar} ref={ref} {...rootAttrs}>
      {state => (
        <>
          {isRenderableNode(startContent) && <span {...slot('startContent')}>{startContent}</span>}
          <span {...slot('label')}>{typeof children === 'function' ? children(state) : children}</span>
          <span aria-hidden="true" {...slot('indicator')}>
            <ChevronBottomIconOutlinedRounded />
          </span>
        </>
      )}
    </SparSidebarSubmenuTrigger>
  );
};

SidebarSubmenuTrigger.displayName = 'Sidebar.SubmenuTrigger';
