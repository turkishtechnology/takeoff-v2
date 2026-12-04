import { createContext, useContext } from 'react';

import { createSafeContext } from '../../hooks';

import type { OnboardingFooterType, OnboardingLabels, OnboardingType } from './types';

export interface OnboardingContextValue {
  type: OnboardingType;
  labels: OnboardingLabels;
}

export const [OnboardingProvider, useOnboardingContext] = createSafeContext<OnboardingContextValue>('OnboardingProvider');

/**
 * Resolved `footerType` of the enclosing `Onboarding.Footer`, so the nav
 * buttons pick a variant that reads on the band. `null` outside a footer.
 */
const OnboardingFooterTypeContext = createContext<OnboardingFooterType | null>(null);

export const OnboardingFooterTypeProvider = OnboardingFooterTypeContext.Provider;

export const useOnboardingFooterType = () => useContext(OnboardingFooterTypeContext);

/** The nav buttons sit on a dark surface: the dark card or a dark / primary band. */
export const useOnDarkSurface = (type: OnboardingType) => {
  const footerType = useOnboardingFooterType();
  if (footerType === 'dark' || footerType === 'primary') return true;
  if (footerType === 'light') return false;
  return type === 'dark';
};
