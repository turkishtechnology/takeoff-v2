import type { ElementType } from 'react';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { OnboardingActionsBase } from './base';
import { useOnboardingContext } from './context';
import type { OnboardingActionsProps, OnboardingActionsSlot } from './types';

export const OnboardingActions = <T extends ElementType = 'div'>(props: OnboardingActionsProps<T>) => {
  const theme = useComponentTheme('OnboardingActions');
  useOnboardingContext('Onboarding.Actions');

  const { rootAttrs, rest } = composeRootAttrs<OnboardingActionsProps, OnboardingActionsSlot>(OnboardingActionsBase, props as OnboardingActionsProps<'div'>, theme);
  const { as, children, ref, ...nativeProps } = rest;
  const Component = (as ?? 'div') as ElementType;

  return (
    <Component {...nativeProps} {...rootAttrs} ref={ref}>
      {children}
    </Component>
  );
};

OnboardingActions.displayName = 'Onboarding.Actions';
