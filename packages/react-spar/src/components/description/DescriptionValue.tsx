import type { ElementType } from 'react';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { DescriptionValueBase } from './base';
import { useDescriptionItemContext } from './context';
import type { DescriptionValueProps } from './types';

export const DescriptionValue = <T extends ElementType = 'dd'>(props: DescriptionValueProps<T>) => {
  const theme = useComponentTheme('DescriptionValue');
  useDescriptionItemContext('Description.Value');

  const { rootAttrs, rest } = composeRootAttrs(DescriptionValueBase, props as DescriptionValueProps<'dd'>, theme);
  const { as, children, ref, ...nativeProps } = rest;
  const Component = (as ?? 'dd') as ElementType;

  return (
    <Component {...nativeProps} {...rootAttrs} ref={ref}>
      {children}
    </Component>
  );
};

DescriptionValue.displayName = 'Description.Value';
