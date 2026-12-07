import type { ElementType } from 'react';
import { TourTitle as SparTourTitle } from '@turkish-technology/spar';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { OnboardingTitleBase } from './base';
import type { OnboardingTitleProps, OnboardingTitleSlot } from './types';

export const OnboardingTitle = <T extends ElementType = 'h2'>(props: OnboardingTitleProps<T>) => {
  const theme = useComponentTheme('OnboardingTitle');

  const { rootAttrs, rest } = composeRootAttrs<OnboardingTitleProps, OnboardingTitleSlot>(OnboardingTitleBase, props as OnboardingTitleProps<'h2'>, theme);
  const { children, ref, ...sparProps } = rest;

  return (
    <SparTourTitle {...sparProps} {...rootAttrs} ref={ref}>
      {children}
    </SparTourTitle>
  );
};

OnboardingTitle.displayName = 'Onboarding.Title';
