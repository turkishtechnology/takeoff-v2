import type { ElementType } from 'react';

import { composeRootAttrs, isRenderableNode } from '../../core';
import { useComponentTheme } from '../../provider';

import { PopconfirmIconBase } from './base';
import { usePopconfirmContentOwnContext } from './context';
import { DEFAULT_ICONS } from './defaults';
import type { PopconfirmIconProps, PopconfirmIconSlot } from './types';

export const PopconfirmIcon = <T extends ElementType = 'span'>(props: PopconfirmIconProps<T>) => {
  const theme = useComponentTheme('PopconfirmIcon');
  const { variant } = usePopconfirmContentOwnContext();

  const { rootAttrs, rest } = composeRootAttrs<PopconfirmIconProps, PopconfirmIconSlot>(PopconfirmIconBase, props as PopconfirmIconProps<'span'>, theme);
  const { as, children, ref, ...nativeProps } = rest;
  const Component = (as ?? 'span') as ElementType;
  const DefaultIcon = DEFAULT_ICONS[variant];

  // Decorative: the question is in the title, so the glyph is hidden from AT.
  return (
    <Component aria-hidden="true" {...nativeProps} {...rootAttrs} ref={ref}>
      {isRenderableNode(children) ? children : <DefaultIcon />}
    </Component>
  );
};

PopconfirmIcon.displayName = 'Popconfirm.Icon';
