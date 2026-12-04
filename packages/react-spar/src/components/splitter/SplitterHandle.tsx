import type { ElementType } from 'react';
import { ChevronBottomIconOutlinedRounded } from '@takeoff-icons/react/chevron-bottom';
import { ChevronLeftIconOutlinedRounded } from '@takeoff-icons/react/chevron-left';
import { ChevronRightIconOutlinedRounded } from '@takeoff-icons/react/chevron-right';
import { ChevronTopIconOutlinedRounded } from '@takeoff-icons/react/chevron-top';
import {
  SplitterCollapseTrigger as SparSplitterCollapseTrigger,
  SplitterHandle as SparSplitterHandle,
  SplitterSeparator as SparSplitterSeparator,
  useSplitterHandleContext,
  type SplitterCollapseDirection,
} from '@turkish-technology/spar';

import { buildSlotAttrs, composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { SplitterHandleBase } from './base';
import { useSplitterOwnContext } from './context';
import type { SplitterHandleProps, SplitterHandleSlot } from './types';

type SlotAttrs = ReturnType<typeof buildSlotAttrs>;

const ICONS = {
  horizontal: { start: ChevronLeftIconOutlinedRounded, end: ChevronRightIconOutlinedRounded },
  vertical: { start: ChevronTopIconOutlinedRounded, end: ChevronBottomIconOutlinedRounded },
};

// Rendered inside SparSplitterHandle so it can read the trigger's action for
// its accessible name. Spar renders nothing while the trigger has no action.
const CollapseButton = ({ direction, attrs }: { direction: SplitterCollapseDirection; attrs: SlotAttrs }) => {
  const { orientation, labels } = useSplitterOwnContext('Splitter.Handle');
  const { getCollapseAction } = useSplitterHandleContext();
  const action = getCollapseAction(direction);
  const label = direction === 'start' ? (action === 'collapse' ? labels.collapsePrevious : labels.expandNext) : action === 'collapse' ? labels.collapseNext : labels.expandPrevious;

  const Icon = ICONS[orientation][direction];

  return (
    <SparSplitterCollapseTrigger {...attrs} direction={direction} aria-label={label}>
      <Icon aria-hidden="true" focusable="false" />
    </SparSplitterCollapseTrigger>
  );
};

export const SplitterHandle = <T extends ElementType = 'div'>(props: SplitterHandleProps<T>) => {
  const theme = useComponentTheme('SplitterHandle');
  const { type, labels } = useSplitterOwnContext('Splitter.Handle');

  // `data-orientation` / `data-dragging` / `data-disabled` are Spar's; the
  // handle repeats the root's `data-type` so a nested splitter keeps its own.
  const { rootAttrs, rest } = composeRootAttrs<SplitterHandleProps, SplitterHandleSlot>(SplitterHandleBase, props as SplitterHandleProps<'div'>, theme, {
    stateAttrs: () => ({ 'data-type': type }),
  });
  const { 'aria-label': ariaLabel, ref, ...sparProps } = rest;

  const layers = {
    themeSlotProps: theme?.slotProps,
    themeClassNames: theme?.classNames,
    instanceSlotProps: props.slotProps,
    instanceClassNames: props.classNames,
  };
  const separatorAttrs = buildSlotAttrs(SplitterHandleBase.getSlotProps('separator'), 'separator' as SplitterHandleSlot, layers);
  const thumbAttrs = buildSlotAttrs(SplitterHandleBase.getSlotProps('thumb'), 'thumb' as SplitterHandleSlot, layers);
  const collapseAttrs = buildSlotAttrs(SplitterHandleBase.getSlotProps('collapseButton'), 'collapseButton' as SplitterHandleSlot, layers);

  return (
    <SparSplitterHandle {...sparProps} ref={ref} {...rootAttrs}>
      {/* An empty label falls back to the default so the separator keeps a name. */}
      <SparSplitterSeparator {...separatorAttrs} aria-label={ariaLabel || labels.handle}>
        <span {...thumbAttrs} aria-hidden="true" />
      </SparSplitterSeparator>
      <CollapseButton direction="start" attrs={collapseAttrs} />
      <CollapseButton direction="end" attrs={collapseAttrs} />
    </SparSplitterHandle>
  );
};

SplitterHandle.displayName = 'Splitter.Handle';
