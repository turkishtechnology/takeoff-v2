import type { ElementType } from 'react';
import { TourOverlay as SparTourOverlay } from '@turkish-technology/spar';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { OnboardingOverlayBase } from './base';
import { useOnboardingContext } from './context';
import { DEFAULT_OVERLAY_PADDING, DEFAULT_OVERLAY_RADIUS } from './defaults';
import type { OnboardingOverlayProps, OnboardingOverlaySlot } from './types';

export const OnboardingOverlay = <T extends ElementType = 'svg'>(props: OnboardingOverlayProps<T>) => {
  const theme = useComponentTheme('OnboardingOverlay');
  useOnboardingContext('Onboarding.Overlay');

  const { rootAttrs, rest } = composeRootAttrs<OnboardingOverlayProps, OnboardingOverlaySlot>(OnboardingOverlayBase, props as OnboardingOverlayProps<'svg'>, theme);
  const { padding = DEFAULT_OVERLAY_PADDING, radius = DEFAULT_OVERLAY_RADIUS, ref, ...sparProps } = rest;

  return <SparTourOverlay {...sparProps} {...rootAttrs} padding={padding} radius={radius} ref={ref} />;
};

OnboardingOverlay.displayName = 'Onboarding.Overlay';
