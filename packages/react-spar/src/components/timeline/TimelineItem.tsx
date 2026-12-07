import type { ElementType } from 'react';

import { useSlots, composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { TimelineItemBase } from './base';
import { TimelineItemProvider, useTimelineContext, type TimelineItemContextValue } from './context';
import type { TimelineItemProps, TimelineItemSlot } from './types';

const ITEM_CONTEXT: TimelineItemContextValue = {};

export const TimelineItem = <T extends ElementType = 'li'>(props: TimelineItemProps<T>) => {
  const theme = useComponentTheme('TimelineItem');
  const slot = useSlots(TimelineItemBase, theme, props);
  // Consumed for the safe-context boundary only — items are laid out through
  // the root's cascading data-* hooks.
  useTimelineContext('Timeline.Item');

  const { rootAttrs, rest } = composeRootAttrs<TimelineItemProps, TimelineItemSlot>(TimelineItemBase, props as TimelineItemProps<'li'>, theme);
  const { indicator, as, children, ref, ...nativeProps } = rest;

  const separatorAttrs = slot('separator');
  const indicatorAttrs = slot('indicator');
  const connectorAttrs = slot('connector');
  const contentAttrs = slot('content');

  const Component = (as ?? 'li') as ElementType;

  return (
    <TimelineItemProvider value={ITEM_CONTEXT}>
      <Component {...nativeProps} {...rootAttrs} ref={ref}>
        <span {...separatorAttrs} aria-hidden="true">
          <span {...indicatorAttrs}>{indicator}</span>
          <span {...connectorAttrs} />
        </span>
        <div {...contentAttrs}>{children}</div>
      </Component>
    </TimelineItemProvider>
  );
};

TimelineItem.displayName = 'Timeline.Item';
