import type { ElementType } from 'react';
import { ChevronBottomIconOutlinedRounded } from '@takeoff-icons/react/chevron-bottom';
import { SidebarSubmenuTrigger as SparSidebarSubmenuTrigger } from '@turkish-technology/spar';

import { buildSlotAttrs, composeRootAttrs, isRenderableNode } from '../../core';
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
  useSidebarOwnContext('Sidebar.SubmenuTrigger');
  const { rootAttrs, rest } = composeRootAttrs(SidebarSubmenuTriggerBase, props as SidebarSubmenuTriggerProps<'button'>, theme);
  const { startContent, children, ref, ...spar } = rest;

  const layers = {
    themeSlotProps: theme?.slotProps,
    themeClassNames: theme?.classNames,
    instanceSlotProps: props.slotProps,
    instanceClassNames: props.classNames,
  };

  return (
    <SparSidebarSubmenuTrigger {...spar} ref={ref} {...rootAttrs}>
      {state => (
        <>
          {isRenderableNode(startContent) && <span {...buildSlotAttrs(SidebarSubmenuTriggerBase.getSlotProps('startContent'), 'startContent', layers)}>{startContent}</span>}
          <span {...buildSlotAttrs(SidebarSubmenuTriggerBase.getSlotProps('label'), 'label', layers)}>{typeof children === 'function' ? children(state) : children}</span>
          <span aria-hidden="true" {...buildSlotAttrs(SidebarSubmenuTriggerBase.getSlotProps('indicator'), 'indicator', layers)}>
            <ChevronBottomIconOutlinedRounded />
          </span>
        </>
      )}
    </SparSidebarSubmenuTrigger>
  );
};

SidebarSubmenuTrigger.displayName = 'Sidebar.SubmenuTrigger';
