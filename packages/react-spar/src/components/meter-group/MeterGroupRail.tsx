import type { CSSProperties, ElementType } from 'react';

import { buildSlotAttrs, composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';
import { formatLabel } from '../../utils';

import { MeterGroupRailBase } from './base';
import { templateValues, useMeterGroupContext } from './context';
import type { MeterGroupRailProps } from './types';

export const MeterGroupRail = <T extends ElementType = 'div'>(props: MeterGroupRailProps<T>) => {
  const theme = useComponentTheme('MeterGroupRail');
  const { items, max, labels } = useMeterGroupContext('MeterGroup.Rail');

  const { rootAttrs, rest } = composeRootAttrs(MeterGroupRailBase, props as MeterGroupRailProps<'div'>, theme);
  const { as, ref, ...nativeProps } = rest;
  const { style: slotStyle, ...segmentAttrs } = buildSlotAttrs(MeterGroupRailBase.getSlotProps('segment'), 'segment', {
    themeSlotProps: theme?.slotProps,
    themeClassNames: theme?.classNames,
    instanceSlotProps: props.slotProps,
    instanceClassNames: props.classNames,
  }) as Record<string, unknown> & { style?: CSSProperties };
  const Component = (as ?? 'div') as ElementType;

  return (
    <Component {...nativeProps} {...rootAttrs} ref={ref}>
      {items.map((item, index) => (
        <span
          key={index}
          {...segmentAttrs}
          // The meter surface and the size are design-system invariants,
          // layered after the slot props so they cannot be overridden. The
          // recipe reads the size as width or height by orientation.
          role="meter"
          aria-label={item.label}
          aria-valuemin={0}
          aria-valuemax={max}
          aria-valuenow={item.value}
          aria-valuetext={formatLabel(labels.valueText, templateValues(item))}
          data-variant={item.color}
          style={{ ...slotStyle, '--tk-meter-group-segment-size': `${item.size}%` } as CSSProperties}
        />
      ))}
    </Component>
  );
};

MeterGroupRail.displayName = 'MeterGroup.Rail';
