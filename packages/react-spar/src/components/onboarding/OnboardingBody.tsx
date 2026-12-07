import type { ElementType } from 'react';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { OnboardingBodyBase } from './base';
import { useOnboardingContext } from './context';
import type { OnboardingBodyProps, OnboardingBodySlot } from './types';

export const OnboardingBody = <T extends ElementType = 'div'>(props: OnboardingBodyProps<T>) => {
  const theme = useComponentTheme('OnboardingBody');
  useOnboardingContext('Onboarding.Body');

  const { rootAttrs, rest } = composeRootAttrs<OnboardingBodyProps, OnboardingBodySlot>(OnboardingBodyBase, props as OnboardingBodyProps<'div'>, theme);
  const { as, children, ref, ...nativeProps } = rest;
  const Component = (as ?? 'div') as ElementType;

  return (
    <Component {...nativeProps} {...rootAttrs} ref={ref}>
      {children}
    </Component>
  );
};

OnboardingBody.displayName = 'Onboarding.Body';
