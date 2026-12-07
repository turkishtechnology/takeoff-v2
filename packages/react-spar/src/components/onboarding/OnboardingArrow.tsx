import type { ElementType } from 'react';
import { TourArrow as SparTourArrow } from '@turkish-technology/spar';

import { composeRootAttrs, renderPointerArrow } from '../../core';
import { useComponentTheme } from '../../provider';

import { OnboardingArrowBase } from './base';
import type { OnboardingArrowProps, OnboardingArrowSlot } from './types';

export const OnboardingArrow = <T extends ElementType = 'svg'>(props: OnboardingArrowProps<T>) => {
  const theme = useComponentTheme('OnboardingArrow');

  const { rootAttrs, rest } = composeRootAttrs<OnboardingArrowProps, OnboardingArrowSlot>(OnboardingArrowBase, props as OnboardingArrowProps<'svg'>, theme);
  const { ref, children, ...sparProps } = rest;

  // Same bordered pointer as Popover / Tooltip; explicit children still win.
  return (
    <SparTourArrow {...sparProps} {...rootAttrs} ref={ref}>
      {children ?? renderPointerArrow()}
    </SparTourArrow>
  );
};

OnboardingArrow.displayName = 'Onboarding.Arrow';
