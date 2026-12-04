import type { ElementType } from 'react';
import { TourContent as SparTourContent } from '@turkish-technology/spar';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { OnboardingContentBase } from './base';
import { useOnboardingContext } from './context';
import type { OnboardingContentProps, OnboardingContentSlot } from './types';

export const OnboardingContent = <T extends ElementType = 'div'>(props: OnboardingContentProps<T>) => {
  const theme = useComponentTheme('OnboardingContent');
  const { type } = useOnboardingContext('Onboarding.Content');

  // Spar emits `data-placement` (`center` on a step without a target),
  // `data-side` / `data-align` and `data-state`; the wrapper adds the surface.
  const { rootAttrs, rest } = composeRootAttrs<OnboardingContentProps, OnboardingContentSlot>(OnboardingContentBase, props as OnboardingContentProps<'div'>, theme, {
    stateAttrs: () => ({ 'data-type': type }),
  });
  const { children, ref, ...sparProps } = rest;

  return (
    <SparTourContent {...sparProps} {...rootAttrs} ref={ref}>
      {children}
    </SparTourContent>
  );
};

OnboardingContent.displayName = 'Onboarding.Content';
