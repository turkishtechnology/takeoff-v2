import type { ElementType } from 'react';
import { PopconfirmArrow as SparPopconfirmArrow } from '@turkish-technology/spar';

import { composeRootAttrs, renderPointerArrow } from '../../core';
import { useComponentTheme } from '../../provider';

import { PopconfirmArrowBase } from './base';
import type { PopconfirmArrowProps, PopconfirmArrowSlot } from './types';

export const PopconfirmArrow = <T extends ElementType = 'svg'>(props: PopconfirmArrowProps<T>) => {
  const theme = useComponentTheme('PopconfirmArrow');

  const { rootAttrs, rest } = composeRootAttrs<PopconfirmArrowProps, PopconfirmArrowSlot>(PopconfirmArrowBase, props as PopconfirmArrowProps<'svg'>, theme);
  const { ref, children, ...sparProps } = rest;

  // Same bordered pointer as Popover.Arrow; an explicit `children` still wins.
  return (
    <SparPopconfirmArrow {...sparProps} {...rootAttrs} ref={ref}>
      {children ?? renderPointerArrow()}
    </SparPopconfirmArrow>
  );
};

PopconfirmArrow.displayName = 'Popconfirm.Arrow';
