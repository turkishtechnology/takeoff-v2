import type { ElementType } from 'react';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { OnboardingMediaBase } from './base';
import { useOnboardingContext } from './context';
import type { OnboardingMediaProps, OnboardingMediaSlot } from './types';

export const OnboardingMedia = <T extends ElementType = 'div'>(props: OnboardingMediaProps<T>) => {
  const theme = useComponentTheme('OnboardingMedia');
  useOnboardingContext('Onboarding.Media');

  const { rootAttrs, rest } = composeRootAttrs<OnboardingMediaProps, OnboardingMediaSlot>(OnboardingMediaBase, props as OnboardingMediaProps<'div'>, theme);
  const { as, children, ref, ...nativeProps } = rest;
  const Component = (as ?? 'div') as ElementType;

  return (
    <Component {...nativeProps} {...rootAttrs} ref={ref}>
      {children}
    </Component>
  );
};

OnboardingMedia.displayName = 'Onboarding.Media';
