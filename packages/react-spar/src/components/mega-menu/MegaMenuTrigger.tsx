import type { ElementType } from 'react';
import { ChevronBottomIconOutlinedRounded } from '@takeoff-icons/react/chevron-bottom';
import { MegaMenuTrigger as SparMegaMenuTrigger } from '@turkish-technology/spar';

import { buildSlotAttrs, composeRootAttrs, isRenderableNode } from '../../core';
import { useComponentTheme } from '../../provider';

import { MegaMenuTriggerBase } from './base';
import { useMegaMenuOwnContext } from './context';
import type { MegaMenuTriggerProps, MegaMenuTriggerSlot } from './types';

export const MegaMenuTrigger = <T extends ElementType = 'button'>(props: MegaMenuTriggerProps<T>) => {
  const theme = useComponentTheme('MegaMenuTrigger');
  useMegaMenuOwnContext('MegaMenu.Trigger');

  // `aria-expanded`, `aria-controls`, `data-state` and `data-disabled` are Spar's.
  const { rootAttrs, rest } = composeRootAttrs<MegaMenuTriggerProps, MegaMenuTriggerSlot>(MegaMenuTriggerBase, props as MegaMenuTriggerProps<'button'>, theme);
  const { startContent, children, ref, ...sparProps } = rest;

  const layers = {
    themeSlotProps: theme?.slotProps,
    themeClassNames: theme?.classNames,
    instanceSlotProps: props.slotProps,
    instanceClassNames: props.classNames,
  };
  const slot = (name: MegaMenuTriggerSlot) => buildSlotAttrs(MegaMenuTriggerBase.getSlotProps(name), name, layers);

  return (
    <SparMegaMenuTrigger {...sparProps} ref={ref} {...rootAttrs}>
      {isRenderableNode(startContent) && (
        <span {...slot('content')} aria-hidden="true">
          {startContent}
        </span>
      )}
      <span {...slot('label')}>{children}</span>
      <span {...slot('indicator')} aria-hidden="true">
        <ChevronBottomIconOutlinedRounded focusable="false" />
      </span>
    </SparMegaMenuTrigger>
  );
};

MegaMenuTrigger.displayName = 'MegaMenu.Trigger';
