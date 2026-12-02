import type { ElementType } from 'react';
import { OtpInput as SparOtpInput } from '@turkish-technology/spar';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';
import { formatLabel } from '../../utils';

import { OtpInputBase } from './base';
import { OtpInputProvider } from './context';
import { DEFAULT_LENGTH, DEFAULT_SIZE, DEFAULT_SLOT_LABEL } from './defaults';
import { OtpInputGroup } from './OtpInputGroup';
import { OtpInputSlot } from './OtpInputSlot';
import type { OtpInputProps } from './types';

export const OtpInput = <T extends ElementType = 'div'>(props: OtpInputProps<T>) => {
  const theme = useComponentTheme('OtpInput');

  // Spar emits the state hooks on the group itself (`data-invalid`,
  // `data-disabled`, `data-readonly`, `data-complete`) and resolves them
  // through Field context; the wrapper only adds the size.
  const { rootAttrs, rest } = composeRootAttrs(OtpInputBase, props as OtpInputProps<'div'>, theme, {
    stateAttrs: ({ size = DEFAULT_SIZE }) => ({ 'data-size': size }),
  });

  const { size = DEFAULT_SIZE, length = DEFAULT_LENGTH, slotLabel, children, ref, ...sparProps } = rest;
  const template = slotLabel || DEFAULT_SLOT_LABEL;

  return (
    <OtpInputProvider value={{ size }}>
      <SparOtpInput {...sparProps} {...rootAttrs} length={length} getSlotLabel={(index, count) => formatLabel(template, { index: index + 1, length: count })} ref={ref}>
        {children ?? (
          <OtpInputGroup>
            {Array.from({ length }, (_, index) => (
              <OtpInputSlot key={index} index={index} />
            ))}
          </OtpInputGroup>
        )}
      </SparOtpInput>
    </OtpInputProvider>
  );
};

OtpInput.displayName = 'OtpInput';
