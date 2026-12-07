import type { ElementType } from 'react';
import { TourPrev as SparTourPrev } from '@turkish-technology/spar';

import { composeRootAttrs, isRenderableNode } from '../../core';
import { useComponentTheme } from '../../provider';

import { OnboardingPrevBase } from './base';
import { useOnboardingContext, useOnDarkSurface } from './context';
import { NavButton } from './navButton';
import type { OnboardingPrevProps, OnboardingPrevSlot } from './types';

export const OnboardingPrev = <T extends ElementType = 'button'>(props: OnboardingPrevProps<T>) => {
  const theme = useComponentTheme('OnboardingPrev');
  const { type, labels } = useOnboardingContext('Onboarding.Prev');

  const onDark = useOnDarkSurface(type);

  const { rootAttrs, rest } = composeRootAttrs<OnboardingPrevProps, OnboardingPrevSlot>(OnboardingPrevBase, props as OnboardingPrevProps<'button'>, theme);
  // Figma's "Back": a small text button, dark text (light on the dark card
  // and on dark / primary footer bands).
  const { as, variant = onDark ? 'white' : 'black', appearance = 'text', children, ref, ...sparProps } = rest;
  const hasCustomChildren = typeof children === 'function' || isRenderableNode(children);

  // Spar owns the behavior (and renders nothing on the first step).
  return (
    <SparTourPrev {...sparProps} {...rootAttrs} as={NavButton} buttonAs={as} variant={variant} appearance={appearance} size="small" ref={ref}>
      {hasCustomChildren ? children : labels.prev}
    </SparTourPrev>
  );
};

OnboardingPrev.displayName = 'Onboarding.Prev';
