import type { ElementType } from 'react';
import { PopconfirmDescription as SparPopconfirmDescription } from '@turkish-technology/spar';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { PopconfirmDescriptionBase } from './base';
import type { PopconfirmDescriptionProps, PopconfirmDescriptionSlot } from './types';

export const PopconfirmDescription = <T extends ElementType = 'p'>(props: PopconfirmDescriptionProps<T>) => {
  const theme = useComponentTheme('PopconfirmDescription');

  const { rootAttrs, rest } = composeRootAttrs<PopconfirmDescriptionProps, PopconfirmDescriptionSlot>(PopconfirmDescriptionBase, props as PopconfirmDescriptionProps<'p'>, theme);
  const { children, ref, ...sparProps } = rest;

  return (
    <SparPopconfirmDescription {...sparProps} {...rootAttrs} ref={ref}>
      {children}
    </SparPopconfirmDescription>
  );
};

PopconfirmDescription.displayName = 'Popconfirm.Description';
