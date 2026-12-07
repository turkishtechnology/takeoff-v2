import type { ElementType } from 'react';
import { PopconfirmTrigger as SparPopconfirmTrigger } from '@turkish-technology/spar';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { PopconfirmTriggerBase } from './base';
import type { PopconfirmTriggerProps, PopconfirmTriggerSlot } from './types';

export const PopconfirmTrigger = <T extends ElementType = 'button'>(props: PopconfirmTriggerProps<T>) => {
  const theme = useComponentTheme('PopconfirmTrigger');

  const { rootAttrs, rest } = composeRootAttrs<PopconfirmTriggerProps, PopconfirmTriggerSlot>(PopconfirmTriggerBase, props as PopconfirmTriggerProps<'button'>, theme);
  const { children, ref, ...sparProps } = rest as PopconfirmTriggerProps<'button'>;

  return (
    <SparPopconfirmTrigger {...sparProps} {...rootAttrs} ref={ref}>
      {children}
    </SparPopconfirmTrigger>
  );
};

PopconfirmTrigger.displayName = 'Popconfirm.Trigger';
