import type { ElementType } from 'react';
import { CloseIconOutlinedRounded } from '@takeoff-icons/react/close';
import { TourClose as SparTourClose } from '@turkish-technology/spar';

import { composeRootAttrs, isRenderableNode } from '../../core';
import { useComponentTheme } from '../../provider';

import { OnboardingCloseBase } from './base';
import { useOnboardingContext } from './context';
import type { OnboardingCloseProps, OnboardingCloseSlot } from './types';

export const OnboardingClose = <T extends ElementType = 'button'>(props: OnboardingCloseProps<T>) => {
  const theme = useComponentTheme('OnboardingClose');
  const { labels } = useOnboardingContext('Onboarding.Close');

  const { rootAttrs, rest } = composeRootAttrs<OnboardingCloseProps, OnboardingCloseSlot>(OnboardingCloseBase, props as OnboardingCloseProps<'button'>, theme);
  const { children, ref, 'aria-label': ariaLabel, ...sparProps } = rest;

  // Same as Popover.Close: the official close glyph by default, named by
  // `labels.close`; custom children (or the render-prop form) bring their
  // own name.
  const hasCustomChildren = typeof children === 'function' || isRenderableNode(children);

  return (
    <SparTourClose {...sparProps} aria-label={ariaLabel ?? (hasCustomChildren ? undefined : labels.close)} {...rootAttrs} ref={ref}>
      {hasCustomChildren ? children : <CloseIconOutlinedRounded />}
    </SparTourClose>
  );
};

OnboardingClose.displayName = 'Onboarding.Close';
