import type { ElementType } from 'react';
import { PopconfirmContent as SparPopconfirmContent } from '@turkish-technology/spar';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { PopconfirmContentBase } from './base';
import { PopconfirmContentProvider } from './context';
import { DEFAULT_VARIANT } from './defaults';
import type { PopconfirmContentProps, PopconfirmContentSlot } from './types';

export const PopconfirmContent = <T extends ElementType = 'div'>(props: PopconfirmContentProps<T>) => {
  const theme = useComponentTheme('PopconfirmContent');

  const { rootAttrs, rest } = composeRootAttrs<PopconfirmContentProps, PopconfirmContentSlot>(PopconfirmContentBase, props as PopconfirmContentProps<'div'>, theme, {
    stateAttrs: ({ variant = DEFAULT_VARIANT }) => ({
      'data-variant': variant,
    }),
  });
  const { variant = DEFAULT_VARIANT, children, ref, ...sparProps } = rest;

  return (
    <PopconfirmContentProvider value={{ variant }}>
      <SparPopconfirmContent {...sparProps} {...rootAttrs} ref={ref}>
        {children}
      </SparPopconfirmContent>
    </PopconfirmContentProvider>
  );
};

PopconfirmContent.displayName = 'Popconfirm.Content';
