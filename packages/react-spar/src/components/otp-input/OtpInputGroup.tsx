import type { ElementType } from 'react';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { OtpInputGroupBase } from './base';
import { useOtpInputOwnContext } from './context';
import type { OtpInputGroupProps } from './types';

export const OtpInputGroup = <T extends ElementType = 'div'>(props: OtpInputGroupProps<T>) => {
  const theme = useComponentTheme('OtpInputGroup');
  useOtpInputOwnContext('OtpInput.Group');
  const { rootAttrs, rest } = composeRootAttrs(OtpInputGroupBase, props as OtpInputGroupProps<'div'>, theme);
  const { as: Component = 'div', children, ref, ...htmlProps } = rest;

  return (
    <Component {...htmlProps} {...rootAttrs} ref={ref}>
      {children}
    </Component>
  );
};

OtpInputGroup.displayName = 'OtpInput.Group';
