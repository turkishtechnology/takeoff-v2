import type { OnboardingFooterType, OnboardingHeaderType, OnboardingLabels, OnboardingProgressType, OnboardingType } from './types';

export const DEFAULT_TYPE: OnboardingType = 'basic';
export const DEFAULT_HEADER_TYPE: OnboardingHeaderType = 'basic';
export const DEFAULT_FOOTER_TYPE: OnboardingFooterType = 'basic';
export const DEFAULT_PROGRESS_TYPE: OnboardingProgressType = 'slider';

/** Spotlight cutout: 4px around the target, 8px corners. */
export const DEFAULT_OVERLAY_PADDING = 4;
export const DEFAULT_OVERLAY_RADIUS = 8;

export const DEFAULT_LABELS: OnboardingLabels = {
  next: 'Next',
  finish: 'Finish',
  prev: 'Back',
  close: 'Close',
  progressText: 'Step {current}/{total}',
  progress: 'Step {current} of {total}',
};
