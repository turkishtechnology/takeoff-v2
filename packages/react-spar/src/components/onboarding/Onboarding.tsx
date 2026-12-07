import { useMemo } from 'react';
import { Tour as SparTour } from '@turkish-technology/spar';

import { useComponentTheme } from '../../provider';
import { resolveLabels } from '../../utils';

import { OnboardingProvider, type OnboardingContextValue } from './context';
import { DEFAULT_LABELS, DEFAULT_TYPE } from './defaults';
import type { OnboardingProps } from './types';

// State-only root: Spar's Tour renders no DOM, so `composeRootAttrs` is
// skipped — there is no element to receive `className` / `data-*` /
// `slotProps.root`. `type` and the resolved `labels` reach the parts through
// `OnboardingProvider`; `Onboarding.Content` emits `data-type`.
export const Onboarding = (props: OnboardingProps) => {
  const theme = useComponentTheme('Onboarding');
  const merged = { ...theme?.defaultProps, ...props };
  // `labels` is merged per key below (defaults <- provider <- instance), not
  // taken from the shallow merge.
  const { type = DEFAULT_TYPE, labels: _labels, children, ...sparProps } = merged;

  const themeLabels = theme?.defaultProps?.labels;
  const labels = useMemo(() => resolveLabels(DEFAULT_LABELS, themeLabels, props.labels), [themeLabels, props.labels]);
  const contextValue = useMemo<OnboardingContextValue>(() => ({ type, labels }), [type, labels]);

  return (
    <OnboardingProvider value={contextValue}>
      <SparTour {...sparProps}>{children}</SparTour>
    </OnboardingProvider>
  );
};

Onboarding.displayName = 'Onboarding';
