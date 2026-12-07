import type { ElementType } from 'react';
import { PopconfirmTitle as SparPopconfirmTitle } from '@turkish-technology/spar';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { PopconfirmTitleBase } from './base';
import type { PopconfirmTitleProps, PopconfirmTitleSlot } from './types';

export const PopconfirmTitle = <T extends ElementType = 'div'>(props: PopconfirmTitleProps<T>) => {
  const theme = useComponentTheme('PopconfirmTitle');

  const { rootAttrs, rest } = composeRootAttrs<PopconfirmTitleProps, PopconfirmTitleSlot>(PopconfirmTitleBase, props as PopconfirmTitleProps<'div'>, theme);
  const { children, ref, ...sparProps } = rest;

  return (
    <SparPopconfirmTitle {...sparProps} {...rootAttrs} ref={ref}>
      {children}
    </SparPopconfirmTitle>
  );
};

PopconfirmTitle.displayName = 'Popconfirm.Title';
