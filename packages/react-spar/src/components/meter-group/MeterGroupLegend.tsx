import type { ElementType } from 'react';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';
import { formatLabel } from '../../utils';

import { MeterGroupLegendBase } from './base';
import { templateValues, useOptionalMeterGroupContext } from './context';
import { DEFAULT_MARKER, DEFAULT_ORIENTATION } from './defaults';
import { MeterGroupLegendItem } from './MeterGroupLegendItem';
import type { MeterGroupLegendProps } from './types';

export const MeterGroupLegend = <T extends ElementType = 'ul'>(props: MeterGroupLegendProps<T>) => {
  const theme = useComponentTheme('MeterGroupLegend');
  const group = useOptionalMeterGroupContext();
  const fallbackOrientation = group?.orientation ?? DEFAULT_ORIENTATION;

  const { rootAttrs, rest } = composeRootAttrs(MeterGroupLegendBase, props as MeterGroupLegendProps<'ul'>, theme, {
    stateAttrs: ({ orientation = fallbackOrientation }) => ({ 'data-orientation': orientation }),
  });
  const { orientation: _orientation, marker = DEFAULT_MARKER, as, children, ref, ...nativeProps } = rest;
  const Component = (as ?? 'ul') as ElementType;

  const content =
    children ??
    group?.items.map((item, index) => (
      <MeterGroupLegendItem key={index} color={item.color} marker={marker}>
        {formatLabel(group.labels.legendItem, templateValues(item))}
      </MeterGroupLegendItem>
    ));

  // Inside a group the meters already announce every label and value, so the
  // legend is hidden from assistive tech (the Progress.Value ruling).
  return (
    <Component aria-hidden={group ? true : undefined} {...nativeProps} {...rootAttrs} ref={ref}>
      {content}
    </Component>
  );
};

MeterGroupLegend.displayName = 'MeterGroup.Legend';
