import type { ElementType } from 'react';
import { StepperDescription as SparStepperDescription } from '@turkish-technology/spar';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { StepperDescriptionBase } from './base';
import { useStepperItem } from './context';
import type { StepperDescriptionProps } from './types';

export const StepperDescription = <T extends ElementType = 'span'>(props: StepperDescriptionProps<T>) => {
  const theme = useComponentTheme('StepperDescription');
  useStepperItem('Stepper.Description');

  const { rootAttrs, rest } = composeRootAttrs(StepperDescriptionBase, props as StepperDescriptionProps<'span'>, theme);
  const { as, children, ref, ...nativeProps } = rest;

  // Spar registers the id with the step's trigger (`aria-describedby`) and
  // locks `aria-hidden`, which keeps the description out of the trigger's
  // accessible NAME; it still reaches assistive technology as the trigger's
  // description.
  return (
    <SparStepperDescription {...nativeProps} {...rootAttrs} as={(as ?? 'span') as ElementType} ref={ref}>
      {children}
    </SparStepperDescription>
  );
};

StepperDescription.displayName = 'Stepper.Description';
