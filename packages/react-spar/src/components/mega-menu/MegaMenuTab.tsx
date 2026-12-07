import type { ElementType } from 'react';
import { ChevronRightIconOutlinedRounded } from '@takeoff-icons/react/chevron-right';
import { MegaMenuTab as SparMegaMenuTab, type MegaMenuTabProps as SparMegaMenuTabProps } from '@turkish-technology/spar';

import { buildSlotAttrs, composeRootAttrs, isRenderableNode } from '../../core';
import { useComponentTheme } from '../../provider';

import { MegaMenuTabBase } from './base';
import { useMegaMenuOwnContext } from './context';
import type { MegaMenuTabProps, MegaMenuTabSlot } from './types';

export const MegaMenuTab = <T extends ElementType = 'button'>(props: MegaMenuTabProps<T>) => {
  const theme = useComponentTheme('MegaMenuTab');
  const { size } = useMegaMenuOwnContext('MegaMenu.Tab');

  // `aria-selected`, `data-state` and the hover selection are Spar's.
  const { rootAttrs, rest } = composeRootAttrs<MegaMenuTabProps, MegaMenuTabSlot>(MegaMenuTabBase, props as MegaMenuTabProps<'button'>, theme, {
    stateAttrs: () => ({ 'data-size': size }),
  });
  const { startContent, children, ref, ...sparProps } = rest;

  const layers = {
    themeSlotProps: theme?.slotProps,
    themeClassNames: theme?.classNames,
    instanceSlotProps: props.slotProps,
    instanceClassNames: props.classNames,
  };
  const slot = (name: MegaMenuTabSlot) => buildSlotAttrs(MegaMenuTabBase.getSlotProps(name), name, layers);

  return (
    <SparMegaMenuTab {...(sparProps as unknown as SparMegaMenuTabProps<'button'>)} ref={ref} {...rootAttrs}>
      {isRenderableNode(startContent) && (
        <span {...slot('content')} aria-hidden="true">
          {startContent}
        </span>
      )}
      <span {...slot('label')}>{children}</span>
      <span {...slot('indicator')} aria-hidden="true">
        <ChevronRightIconOutlinedRounded focusable="false" />
      </span>
    </SparMegaMenuTab>
  );
};

MegaMenuTab.displayName = 'MegaMenu.Tab';
