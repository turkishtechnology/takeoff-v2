import { useMemo, type ElementType } from 'react';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';
import { resolveLabels } from '../../utils';

import { MeterGroupBase } from './base';
import { MeterGroupProvider, type MeterGroupContextValue, type ResolvedMeterGroupItem } from './context';
import { COLOR_SEQUENCE, DEFAULT_ARIA_LABEL, DEFAULT_LABELS, DEFAULT_MAX, DEFAULT_ORIENTATION, DEFAULT_SIZE } from './defaults';
import { MeterGroupLegend } from './MeterGroupLegend';
import { MeterGroupRail } from './MeterGroupRail';
import type { MeterGroupItem, MeterGroupProps } from './types';

// Pure normalisation: unsafe numbers count as 0, colours fill in by index, and
// each segment's share is cut at whatever room the earlier ones left, so the
// rail never overflows.
export const resolveMeterGroupItems = (items: MeterGroupItem[], max: number): ResolvedMeterGroupItem[] => {
  let used = 0;
  return items.map((item, index) => {
    const value = Number.isFinite(item.value) && item.value > 0 ? item.value : 0;
    const share = (value * 100) / max;
    const size = Math.min(share, 100 - used);
    used += size;
    return {
      label: item.label,
      value,
      color: item.color ?? COLOR_SEQUENCE[index % COLOR_SEQUENCE.length],
      icon: item.icon,
      percent: Math.round(share),
      size,
    };
  });
};

export const MeterGroup = <T extends ElementType = 'div'>(props: MeterGroupProps<T>) => {
  const theme = useComponentTheme('MeterGroup');

  const { rootAttrs, rest } = composeRootAttrs(MeterGroupBase, props as MeterGroupProps<'div'>, theme, {
    stateAttrs: ({ orientation = DEFAULT_ORIENTATION, size = DEFAULT_SIZE }) => ({
      'data-orientation': orientation,
      'data-size': size,
    }),
  });

  const { value: items, max: rawMax, orientation = DEFAULT_ORIENTATION, size: _size, labels: _labels, as, children, ref, ...nativeProps } = rest;

  // `labels` is merged per key: defaults <- provider `defaultProps.labels` <- instance.
  const themeLabels = theme?.defaultProps?.labels;
  const labels = useMemo(() => resolveLabels(DEFAULT_LABELS, themeLabels, props.labels), [themeLabels, props.labels]);

  const max = typeof rawMax === 'number' && Number.isFinite(rawMax) && rawMax > 0 ? rawMax : DEFAULT_MAX;
  const contextValue = useMemo<MeterGroupContextValue>(() => ({ items: resolveMeterGroupItems(items ?? [], max), max, orientation, labels }), [items, max, orientation, labels]);

  // A consumer aria-labelledby names the group, so the default aria-label steps aside.
  const ariaLabel = nativeProps['aria-label'] ?? (nativeProps['aria-labelledby'] ? undefined : DEFAULT_ARIA_LABEL);
  const Component = (as ?? 'div') as ElementType;

  return (
    <MeterGroupProvider value={contextValue}>
      <Component role="group" {...nativeProps} aria-label={ariaLabel} {...rootAttrs} ref={ref}>
        {/* Figma's default (flip=false): the legend above a horizontal rail,
            to the right of a vertical one. */}
        {children ??
          (orientation === 'vertical' ? (
            <>
              <MeterGroupRail />
              <MeterGroupLegend />
            </>
          ) : (
            <>
              <MeterGroupLegend />
              <MeterGroupRail />
            </>
          ))}
      </Component>
    </MeterGroupProvider>
  );
};

MeterGroup.displayName = 'MeterGroup';
