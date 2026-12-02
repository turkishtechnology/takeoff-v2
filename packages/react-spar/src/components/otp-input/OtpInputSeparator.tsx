import type { ElementType } from 'react';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { OtpInputSeparatorBase } from './base';
import { useOtpInputOwnContext } from './context';
import type { OtpInputSeparatorProps } from './types';

export const OtpInputSeparator = <T extends ElementType = 'span'>(props: OtpInputSeparatorProps<T>) => {
  const theme = useComponentTheme('OtpInputSeparator');
  useOtpInputOwnContext('OtpInput.Separator');
  const { rootAttrs, rest } = composeRootAttrs(OtpInputSeparatorBase, props as OtpInputSeparatorProps<'span'>, theme);
  const { as: Component = 'span', children, ref, ...htmlProps } = rest;

  return (
    <Component aria-hidden="true" {...htmlProps} {...rootAttrs} ref={ref}>
      {children}
    </Component>
  );
};

OtpInputSeparator.displayName = 'OtpInput.Separator';
