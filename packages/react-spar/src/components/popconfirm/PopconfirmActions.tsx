import type { ElementType } from 'react';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { PopconfirmActionsBase } from './base';
import type { PopconfirmActionsProps, PopconfirmActionsSlot } from './types';

export const PopconfirmActions = <T extends ElementType = 'div'>(props: PopconfirmActionsProps<T>) => {
  const theme = useComponentTheme('PopconfirmActions');

  const { rootAttrs, rest } = composeRootAttrs<PopconfirmActionsProps, PopconfirmActionsSlot>(PopconfirmActionsBase, props as PopconfirmActionsProps<'div'>, theme);
  const { as, children, ref, ...nativeProps } = rest;
  const Component = (as ?? 'div') as ElementType;

  return (
    <Component {...nativeProps} {...rootAttrs} ref={ref}>
      {children}
    </Component>
  );
};

PopconfirmActions.displayName = 'Popconfirm.Actions';
