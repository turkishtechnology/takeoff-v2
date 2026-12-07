import type { ElementType } from 'react';

import { buildSlotAttrs, composeRootAttrs, isRenderableNode } from '../../core';
import { useComponentTheme } from '../../provider';

import { SignBase } from './base';
import { DEFAULT_APPEARANCE, DEFAULT_SIZE, DEFAULT_STATUS_ICONS, DEFAULT_VARIANT } from './defaults';
import type { SignProps, SignSlot } from './types';

export const Sign = <T extends ElementType = 'span'>(props: SignProps<T>) => {
  const theme = useComponentTheme('Sign');

  const { rootAttrs, rest } = composeRootAttrs<SignProps<'span'>, SignSlot>(SignBase, props as SignProps<'span'>, theme, {
    stateAttrs: ({ variant = DEFAULT_VARIANT, appearance = DEFAULT_APPEARANCE, size = DEFAULT_SIZE, rounded }) => ({
      'data-variant': variant,
      'data-type': appearance,
      'data-size': size,
      'data-rounded': rounded ? '' : undefined,
    }),
  });

  const { variant = DEFAULT_VARIANT, appearance: _appearance, size: _size, rounded: _rounded, as, children, ref, ...nativeProps } = rest;

  const iconAttrs = buildSlotAttrs(SignBase.getSlotProps('icon'), 'icon' as SignSlot, {
    themeSlotProps: theme?.slotProps,
    themeClassNames: theme?.classNames,
    instanceSlotProps: props.slotProps,
    instanceClassNames: props.classNames,
  });

  // Decorative unless the consumer names it; a named sign is announced once as an image.
  const named = Boolean(nativeProps['aria-label'] || nativeProps['aria-labelledby']);
  const a11yAttrs = named ? { role: 'img' } : { 'aria-hidden': true };

  const DefaultIcon = DEFAULT_STATUS_ICONS[variant];
  const icon = isRenderableNode(children) ? children : DefaultIcon ? <DefaultIcon /> : null;
  const Component = (as ?? 'span') as ElementType;

  return (
    <Component {...a11yAttrs} {...nativeProps} {...rootAttrs} ref={ref}>
      {icon != null && (
        <span aria-hidden {...iconAttrs}>
          {icon}
        </span>
      )}
    </Component>
  );
};

Sign.displayName = 'Sign';
