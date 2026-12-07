import type { ElementType } from 'react';

import { buildSlotAttrs, composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { MeterGroupCardsBase } from './base';
import { useMeterGroupContext } from './context';
import type { MeterGroupCardsProps, MeterGroupCardsSlot } from './types';

export const MeterGroupCards = <T extends ElementType = 'div'>(props: MeterGroupCardsProps<T>) => {
  const theme = useComponentTheme('MeterGroupCards');
  const { items, labels } = useMeterGroupContext('MeterGroup.Cards');

  const { rootAttrs, rest } = composeRootAttrs(MeterGroupCardsBase, props as MeterGroupCardsProps<'div'>, theme);
  const { as, ref, ...nativeProps } = rest;
  const slot = (name: Exclude<MeterGroupCardsSlot, 'root'>) =>
    buildSlotAttrs(MeterGroupCardsBase.getSlotProps(name), name, {
      themeSlotProps: theme?.slotProps,
      themeClassNames: theme?.classNames,
      instanceSlotProps: props.slotProps,
      instanceClassNames: props.classNames,
    });
  const Component = (as ?? 'div') as ElementType;

  // The meters already announce every label and value, so the cards are
  // hidden from assistive tech (the Progress.Value ruling).
  return (
    <Component aria-hidden {...nativeProps} {...rootAttrs} ref={ref}>
      {items.map((item, index) => (
        <div key={index} {...slot('card')} data-variant={item.color}>
          <span {...slot('cardLabel')}>{item.label}</span>
          <span {...slot('cardValue')}>
            {item.percent}
            <span {...slot('cardUnit')}>{labels.cardUnit}</span>
          </span>
          {item.icon != null && <span {...slot('cardIcon')}>{item.icon}</span>}
        </div>
      ))}
    </Component>
  );
};

MeterGroupCards.displayName = 'MeterGroup.Cards';
