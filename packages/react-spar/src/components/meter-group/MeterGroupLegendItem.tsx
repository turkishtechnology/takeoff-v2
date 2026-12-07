import type { ElementType } from 'react';

import { buildSlotAttrs, composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { MeterGroupLegendItemBase } from './base';
import { COLOR_SEQUENCE, DEFAULT_MARKER } from './defaults';
import type { MeterGroupLegendItemProps } from './types';

export const MeterGroupLegendItem = <T extends ElementType = 'li'>(props: MeterGroupLegendItemProps<T>) => {
  const theme = useComponentTheme('MeterGroupLegendItem');

  const { rootAttrs, rest } = composeRootAttrs(MeterGroupLegendItemBase, props as MeterGroupLegendItemProps<'li'>, theme, {
    stateAttrs: ({ color = COLOR_SEQUENCE[0], marker = DEFAULT_MARKER, icon }) => ({
      'data-variant': color,
      // An icon replaces the shape (Figma's `icon` legend sign).
      'data-marker': icon == null ? marker : 'icon',
    }),
  });
  const { color: _color, marker: _marker, icon, as, children, ref, ...nativeProps } = rest;
  const markerAttrs = buildSlotAttrs(MeterGroupLegendItemBase.getSlotProps('marker'), 'marker', {
    themeSlotProps: theme?.slotProps,
    themeClassNames: theme?.classNames,
    instanceSlotProps: props.slotProps,
    instanceClassNames: props.classNames,
  });
  const Component = (as ?? 'li') as ElementType;

  return (
    <Component {...nativeProps} {...rootAttrs} ref={ref}>
      <span aria-hidden {...markerAttrs}>
        {icon}
      </span>
      {children}
    </Component>
  );
};

MeterGroupLegendItem.displayName = 'MeterGroup.LegendItem';
