import type { ElementType } from 'react';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { DescriptionItemBase } from './base';
import { DescriptionItemProvider, useDescriptionContext, type DescriptionItemContextValue } from './context';
import type { DescriptionItemProps } from './types';

const ITEM_CONTEXT: DescriptionItemContextValue = {};

export const DescriptionItem = <T extends ElementType = 'div'>(props: DescriptionItemProps<T>) => {
  const theme = useComponentTheme('DescriptionItem');
  const root = useDescriptionContext('Description.Item');

  const { rootAttrs, rest } = composeRootAttrs(DescriptionItemBase, props as DescriptionItemProps<'div'>, theme, {
    stateAttrs: ({ orientation = root.orientation }) => ({ 'data-orientation': orientation }),
  });
  const { orientation: _orientation, as, children, ref, ...nativeProps } = rest;
  const Component = (as ?? 'div') as ElementType;

  return (
    <DescriptionItemProvider value={ITEM_CONTEXT}>
      <Component {...nativeProps} {...rootAttrs} ref={ref}>
        {children}
      </Component>
    </DescriptionItemProvider>
  );
};

DescriptionItem.displayName = 'Description.Item';
