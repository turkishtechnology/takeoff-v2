import type { ElementType } from 'react';

import { buildSlotAttrs, composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { DescriptionLabelBase } from './base';
import { useDescriptionContext, useDescriptionItemContext } from './context';
import type { DescriptionLabelProps, DescriptionLabelSlot } from './types';

export const DescriptionLabel = <T extends ElementType = 'dt'>(props: DescriptionLabelProps<T>) => {
  const theme = useComponentTheme('DescriptionLabel');
  useDescriptionItemContext('Description.Label');
  const { separator } = useDescriptionContext('Description.Label');

  const { rootAttrs, rest } = composeRootAttrs<DescriptionLabelProps, DescriptionLabelSlot>(DescriptionLabelBase, props as DescriptionLabelProps<'dt'>, theme);
  const { icon, as, children, ref, ...nativeProps } = rest;

  const slotLayering = {
    themeSlotProps: theme?.slotProps,
    themeClassNames: theme?.classNames,
    instanceSlotProps: props.slotProps,
    instanceClassNames: props.classNames,
  };

  const Component = (as ?? 'dt') as ElementType;

  return (
    <Component {...nativeProps} {...rootAttrs} ref={ref}>
      {icon != null && (
        <span {...buildSlotAttrs(DescriptionLabelBase.getSlotProps('icon'), 'icon', slotLayering)} aria-hidden="true">
          {icon}
        </span>
      )}
      {children}
      {separator !== '' && (
        <span {...buildSlotAttrs(DescriptionLabelBase.getSlotProps('separator'), 'separator', slotLayering)} aria-hidden="true">
          {separator}
        </span>
      )}
    </Component>
  );
};

DescriptionLabel.displayName = 'Description.Label';
