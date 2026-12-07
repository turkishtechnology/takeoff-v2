import type { ElementType } from 'react';
import { TourNext as SparTourNext } from '@turkish-technology/spar';

import { composeRootAttrs, isRenderableNode } from '../../core';
import { useComponentTheme } from '../../provider';

import { OnboardingNextBase } from './base';
import { useOnboardingContext, useOnboardingFooterType } from './context';
import { NavButton } from './navButton';
import type { OnboardingNextProps, OnboardingNextSlot } from './types';

export const OnboardingNext = <T extends ElementType = 'button'>(props: OnboardingNextProps<T>) => {
  const theme = useComponentTheme('OnboardingNext');
  const { labels } = useOnboardingContext('Onboarding.Next');
  // A primary button disappears on the primary footer band: go white there.
  const defaultVariant = useOnboardingFooterType() === 'primary' ? 'white' : 'primary';

  const { rootAttrs, rest } = composeRootAttrs<OnboardingNextProps, OnboardingNextSlot>(OnboardingNextBase, props as OnboardingNextProps<'button'>, theme);
  const { as, variant = defaultVariant, appearance = 'filled', children, ref, ...sparProps } = rest;
  const hasCustomChildren = typeof children === 'function' || isRenderableNode(children);

  // Spar owns the behavior: next step, or finish (and `data-last`) on the
  // last one, where the default label switches to `labels.finish`.
  return (
    <SparTourNext {...sparProps} {...rootAttrs} as={NavButton} buttonAs={as} variant={variant} appearance={appearance} size="small" ref={ref}>
      {hasCustomChildren ? children : ({ isLast }) => (isLast ? labels.finish : labels.next)}
    </SparTourNext>
  );
};

OnboardingNext.displayName = 'Onboarding.Next';
