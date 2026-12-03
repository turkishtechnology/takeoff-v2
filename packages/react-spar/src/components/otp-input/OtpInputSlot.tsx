import type { ElementType } from 'react';
import { OtpInputSlot as SparOtpInputSlot } from '@turkish-technology/spar';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { OtpInputSlotBase } from './base';
import type { OtpInputSlotProps } from './types';

export const OtpInputSlot = <T extends ElementType = 'input'>(props: OtpInputSlotProps<T>) => {
  const theme = useComponentTheme('OtpInputSlot');
  const { rootAttrs, rest } = composeRootAttrs(OtpInputSlotBase, props as OtpInputSlotProps<'input'>, theme);
  const { ref, ...sparProps } = rest;

  return <SparOtpInputSlot {...sparProps} {...rootAttrs} ref={ref} />;
};

OtpInputSlot.displayName = 'OtpInput.Slot';
