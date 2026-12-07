import { createComponentBase } from '../../core';

import type {
  OnboardingActionsProps,
  OnboardingActionsSlot,
  OnboardingArrowProps,
  OnboardingArrowSlot,
  OnboardingBodyProps,
  OnboardingBodySlot,
  OnboardingCloseProps,
  OnboardingCloseSlot,
  OnboardingContentProps,
  OnboardingContentSlot,
  OnboardingDescriptionProps,
  OnboardingDescriptionSlot,
  OnboardingFooterProps,
  OnboardingFooterSlot,
  OnboardingHeaderProps,
  OnboardingHeaderSlot,
  OnboardingIconProps,
  OnboardingIconSlot,
  OnboardingMediaProps,
  OnboardingMediaSlot,
  OnboardingNextProps,
  OnboardingNextSlot,
  OnboardingOverlayProps,
  OnboardingOverlaySlot,
  OnboardingPrevProps,
  OnboardingPrevSlot,
  OnboardingProgressProps,
  OnboardingProgressSlot,
  OnboardingTitleProps,
  OnboardingTitleSlot,
} from './types';

// `Onboarding` (root, inherited — wraps SparTour) and `Onboarding.Step`
// (inherited — wraps SparTour.Step) render no DOM, so they have no base:
// there is no class, slot or `data-*` to emit.

// @archetype inherited — wraps SparTour.Overlay
export const OnboardingOverlayBase = createComponentBase<OnboardingOverlayProps, OnboardingOverlaySlot>({
  name: 'OnboardingOverlay',
  slots: ['root'] as const,
  classes: {
    root: 'tk-onboarding-overlay',
  },
});

// @archetype inherited — wraps SparTour.Content
export const OnboardingContentBase = createComponentBase<OnboardingContentProps, OnboardingContentSlot>({
  name: 'OnboardingContent',
  slots: ['root'] as const,
  classes: {
    root: 'tk-onboarding-content',
  },
});

// @archetype inherited — wraps SparTour.Arrow
export const OnboardingArrowBase = createComponentBase<OnboardingArrowProps, OnboardingArrowSlot>({
  name: 'OnboardingArrow',
  slots: ['root'] as const,
  classes: {
    root: 'tk-onboarding-arrow',
  },
});

// @archetype react-enhancement — no upstream part; the header band (Figma `onboarding-header`)
export const OnboardingHeaderBase = createComponentBase<OnboardingHeaderProps, OnboardingHeaderSlot>({
  name: 'OnboardingHeader',
  slots: ['root'] as const,
  classes: {
    root: 'tk-onboarding-header',
  },
});

// @archetype react-enhancement — no upstream part; the framed sign icon before the title
export const OnboardingIconBase = createComponentBase<OnboardingIconProps, OnboardingIconSlot>({
  name: 'OnboardingIcon',
  slots: ['root'] as const,
  classes: {
    root: 'tk-onboarding-icon',
  },
});

// @archetype inherited — wraps SparTour.Title
export const OnboardingTitleBase = createComponentBase<OnboardingTitleProps, OnboardingTitleSlot>({
  name: 'OnboardingTitle',
  slots: ['root'] as const,
  classes: {
    root: 'tk-onboarding-title',
  },
});

// @archetype inherited — wraps SparTour.Close
export const OnboardingCloseBase = createComponentBase<OnboardingCloseProps, OnboardingCloseSlot>({
  name: 'OnboardingClose',
  slots: ['root'] as const,
  classes: {
    root: 'tk-onboarding-close',
  },
});

// @archetype react-enhancement — no upstream part; content area (Figma `onboarding-body`)
export const OnboardingBodyBase = createComponentBase<OnboardingBodyProps, OnboardingBodySlot>({
  name: 'OnboardingBody',
  slots: ['root'] as const,
  classes: {
    root: 'tk-onboarding-body',
  },
});

// @archetype react-enhancement — no upstream part; cover image box
export const OnboardingMediaBase = createComponentBase<OnboardingMediaProps, OnboardingMediaSlot>({
  name: 'OnboardingMedia',
  slots: ['root'] as const,
  classes: {
    root: 'tk-onboarding-media',
  },
});

// @archetype inherited — wraps SparTour.Description
export const OnboardingDescriptionBase = createComponentBase<OnboardingDescriptionProps, OnboardingDescriptionSlot>({
  name: 'OnboardingDescription',
  slots: ['root'] as const,
  classes: {
    root: 'tk-onboarding-description',
  },
});

// @archetype react-enhancement — no upstream part; the footer band (Figma `onboarding-footer`)
export const OnboardingFooterBase = createComponentBase<OnboardingFooterProps, OnboardingFooterSlot>({
  name: 'OnboardingFooter',
  slots: ['root'] as const,
  classes: {
    root: 'tk-onboarding-footer',
  },
});

// @archetype react-enhancement — no upstream part; reads the step state from Spar's useTourContext (Figma `step-indicator`)
export const OnboardingProgressBase = createComponentBase<OnboardingProgressProps, OnboardingProgressSlot>({
  name: 'OnboardingProgress',
  slots: ['root', 'item', 'track', 'bar', 'count', 'current'] as const,
  classes: {
    root: 'tk-onboarding-progress',
    item: 'tk-onboarding-progress-item',
    track: 'tk-onboarding-progress-track',
    bar: 'tk-onboarding-progress-bar',
    count: 'tk-onboarding-progress-count',
    current: 'tk-onboarding-progress-current',
  },
});

// @archetype react-enhancement — no upstream part; the button row
export const OnboardingActionsBase = createComponentBase<OnboardingActionsProps, OnboardingActionsSlot>({
  name: 'OnboardingActions',
  slots: ['root'] as const,
  classes: {
    root: 'tk-onboarding-actions',
  },
});

// @archetype inherited — wraps SparTour.Prev, rendered as a Takeoff Button
export const OnboardingPrevBase = createComponentBase<OnboardingPrevProps, OnboardingPrevSlot>({
  name: 'OnboardingPrev',
  slots: ['root'] as const,
  classes: {
    root: 'tk-onboarding-prev',
  },
});

// @archetype inherited — wraps SparTour.Next, rendered as a Takeoff Button
export const OnboardingNextBase = createComponentBase<OnboardingNextProps, OnboardingNextSlot>({
  name: 'OnboardingNext',
  slots: ['root'] as const,
  classes: {
    root: 'tk-onboarding-next',
  },
});
