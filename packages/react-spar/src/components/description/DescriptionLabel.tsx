import type { ElementType } from 'react';

import { useSlots, composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { DescriptionLabelBase } from './base';
import { useDescriptionContext, useDescriptionItemContext } from './context';
import type { DescriptionLabelProps, DescriptionLabelSlot } from './types';

export const DescriptionLabel = <T extends ElementType = 'dt'>(props: DescriptionLabelProps<T>) => {
  const theme = useComponentTheme('DescriptionLabel');
  const slot = useSlots(DescriptionLabelBase, theme, props);
  useDescriptionItemContext('Description.Label');
  const { separator } = useDescriptionContext('Description.Label');

  const { rootAttrs, rest } = composeRootAttrs<DescriptionLabelProps, DescriptionLabelSlot>(DescriptionLabelBase, props as DescriptionLabelProps<'dt'>, theme);
  const { icon, as, children, ref, ...nativeProps } = rest;

  const Component = (as ?? 'dt') as ElementType;

  return (
    <Component {...nativeProps} {...rootAttrs} ref={ref}>
      {icon != null && (
        <span {...slot('icon')} aria-hidden="true">
          {icon}
        </span>
      )}
      {children}
      {separator !== '' && (
        <span {...slot('separator')} aria-hidden="true">
          {separator}
        </span>
      )}
    </Component>
  );
};

DescriptionLabel.displayName = 'Description.Label';
