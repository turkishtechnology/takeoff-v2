import type { ElementType } from 'react';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { OnboardingIconBase } from './base';
import { useOnboardingContext } from './context';
import type { OnboardingIconProps, OnboardingIconSlot } from './types';

export const OnboardingIcon = <T extends ElementType = 'span'>(props: OnboardingIconProps<T>) => {
  const theme = useComponentTheme('OnboardingIcon');
  useOnboardingContext('Onboarding.Icon');

  const { rootAttrs, rest } = composeRootAttrs<OnboardingIconProps, OnboardingIconSlot>(OnboardingIconBase, props as OnboardingIconProps<'span'>, theme);
  const { as, children, ref, ...nativeProps } = rest;
  const Component = (as ?? 'span') as ElementType;

  // Decorative: the title names the step. `aria-hidden={false}` opts out.
  return (
    <Component aria-hidden="true" {...nativeProps} {...rootAttrs} ref={ref}>
      {children}
    </Component>
  );
};

OnboardingIcon.displayName = 'Onboarding.Icon';
