import type { ElementType } from 'react';
import { TourDescription as SparTourDescription } from '@turkish-technology/spar';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { OnboardingDescriptionBase } from './base';
import type { OnboardingDescriptionProps, OnboardingDescriptionSlot } from './types';

export const OnboardingDescription = <T extends ElementType = 'p'>(props: OnboardingDescriptionProps<T>) => {
  const theme = useComponentTheme('OnboardingDescription');

  const { rootAttrs, rest } = composeRootAttrs<OnboardingDescriptionProps, OnboardingDescriptionSlot>(OnboardingDescriptionBase, props as OnboardingDescriptionProps<'p'>, theme);
  const { children, ref, ...sparProps } = rest;

  return (
    <SparTourDescription {...sparProps} {...rootAttrs} ref={ref}>
      {children}
    </SparTourDescription>
  );
};

OnboardingDescription.displayName = 'Onboarding.Description';
