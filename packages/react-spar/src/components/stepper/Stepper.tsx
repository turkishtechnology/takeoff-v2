import { useMemo, type ElementType, type KeyboardEventHandler } from 'react';
import { Stepper as SparStepper } from '@turkish-technology/spar';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { StepperBase } from './base';
import { StepperProvider, type StepperContextValue } from './context';
import { DEFAULT_ACTIVE, DEFAULT_COMPLETED_LABEL, DEFAULT_ERROR_LABEL, DEFAULT_MODE, DEFAULT_ORIENTATION, DEFAULT_SIZE } from './defaults';
import type { StepperProps } from './types';

export const Stepper = <T extends ElementType = 'ol'>(props: StepperProps<T>) => {
  const theme = useComponentTheme('Stepper');

  const { rootAttrs, rest } = composeRootAttrs(StepperBase, props as StepperProps<'ol'>, theme, {
    stateAttrs: ({ orientation = DEFAULT_ORIENTATION, mode = DEFAULT_MODE, size = DEFAULT_SIZE, linear = false, reverse = false }) => ({
      'data-orientation': orientation,
      'data-mode': mode,
      'data-size': size,
      'data-linear': linear ? '' : undefined,
      'data-reverse': reverse ? '' : undefined,
    }),
  });

  const {
    active,
    defaultActive = DEFAULT_ACTIVE,
    onActiveChange,
    onStepClick,
    orientation = DEFAULT_ORIENTATION,
    mode = DEFAULT_MODE,
    // Consumed only as root data-* hooks above; destructured so the <ol>
    // doesn't receive unknown DOM attributes.
    size: _size,
    linear = false,
    reverse: _reverse,
    completedLabel = DEFAULT_COMPLETED_LABEL,
    errorLabel = DEFAULT_ERROR_LABEL,
    onKeyDown: nativeOnKeyDown,
    as,
    children,
    ref,
    ...nativeProps
  } = rest;

  const contextValue = useMemo<StepperContextValue>(() => ({ mode, completedLabel, errorLabel }), [mode, completedLabel, errorLabel]);

  // Root slotProps take the same precedence over the prop-level handler they
  // already had via spread order. Spar runs it first and skips its arrow-key
  // focus movement when the handler prevented the default.
  const { onKeyDown: slotOnKeyDown, ...restRootAttrs } = rootAttrs as typeof rootAttrs & { onKeyDown?: KeyboardEventHandler<HTMLElement> };
  const userOnKeyDown = slotOnKeyDown ?? (nativeOnKeyDown as KeyboardEventHandler<HTMLElement> | undefined);

  return (
    <StepperProvider value={contextValue}>
      <SparStepper
        {...nativeProps}
        {...restRootAttrs}
        as={(as ?? 'ol') as ElementType}
        ref={ref}
        active={active}
        defaultActive={defaultActive}
        onActiveChange={onActiveChange}
        onStepClick={onStepClick}
        orientation={orientation}
        linear={linear}
        onKeyDown={userOnKeyDown}
      >
        {children}
      </SparStepper>
    </StepperProvider>
  );
};

Stepper.displayName = 'Stepper';
