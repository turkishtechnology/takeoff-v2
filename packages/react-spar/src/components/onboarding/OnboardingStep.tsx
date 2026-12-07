import { TourStep as SparTourStep } from '@turkish-technology/spar';

import { useComponentTheme } from '../../provider';

import { useOnboardingContext } from './context';
import type { OnboardingStepProps } from './types';

// Renders no DOM (Spar's TourStep is a registration + context boundary), so
// it takes no styling layers. Theme `defaultProps` (e.g. an app-wide `side`)
// still apply.
export const OnboardingStep = (props: OnboardingStepProps) => {
  const theme = useComponentTheme('OnboardingStep');
  useOnboardingContext('Onboarding.Step');
  const { children, ...sparProps } = { ...theme?.defaultProps, ...props };

  return <SparTourStep {...sparProps}>{children}</SparTourStep>;
};

OnboardingStep.displayName = 'Onboarding.Step';
