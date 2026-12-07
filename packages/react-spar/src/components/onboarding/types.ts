import type { ElementType, ReactNode } from 'react';
import type {
  PolymorphicProps,
  TourCloseProps as SparTourCloseProps,
  TourContentProps as SparTourContentProps,
  TourNextProps as SparTourNextProps,
  TourOverlayProps as SparTourOverlayProps,
  TourPrevProps as SparTourPrevProps,
  TourProps as SparTourProps,
  TourStepProps as SparTourStepProps,
} from '@turkish-technology/spar';

import type { ClassNamesMap, SlotPropsMap, StateOnlyComponentThemeConfig } from '../../core';
import type { ButtonAppearance, ButtonVariant } from '../button';

/** Card surface. Figma `type`. */
export type OnboardingType = 'basic' | 'light' | 'dark';

/** Header band treatment (Figma `onboarding-header` `style`). */
export type OnboardingHeaderType = 'basic' | 'divided' | 'light' | 'dark' | 'primary';

/** Footer band treatment (Figma `onboarding-footer` `style`). */
export type OnboardingFooterType = 'basic' | 'divided' | 'light' | 'dark' | 'primary';

/** Step indicator style (Figma `step-indicator` `type`). */
export type OnboardingProgressType = 'text' | 'slider' | 'dot' | 'stepper';

/**
 * Every string the Onboarding renders or announces. Templates take
 * `{current}` (1-based step) and `{total}`.
 */
export interface OnboardingLabels {
  /** Next button. @defaultValue 'Next' */
  next: string;
  /** Next button on the last step. @defaultValue 'Finish' */
  finish: string;
  /** Previous button. @defaultValue 'Back' */
  prev: string;
  /** Accessible name of the icon-only close button. @defaultValue 'Close' */
  close: string;
  /** Visible text of the `text` progress. @defaultValue 'Step {current}/{total}' */
  progressText: string;
  /** Accessible name of the progress indicator. @defaultValue 'Step {current} of {total}' */
  progress: string;
}

export type OnboardingOverlaySlot = 'root';
export type OnboardingContentSlot = 'root';
export type OnboardingArrowSlot = 'root';
export type OnboardingHeaderSlot = 'root';
export type OnboardingIconSlot = 'root';
export type OnboardingTitleSlot = 'root';
export type OnboardingCloseSlot = 'root';
export type OnboardingBodySlot = 'root';
export type OnboardingMediaSlot = 'root';
export type OnboardingDescriptionSlot = 'root';
export type OnboardingFooterSlot = 'root';
export type OnboardingProgressSlot = 'root' | 'item' | 'track' | 'bar' | 'count' | 'current';
export type OnboardingActionsSlot = 'root';
export type OnboardingPrevSlot = 'root';
export type OnboardingNextSlot = 'root';

/**
 * Public props for the Onboarding root: a guided tour that walks the user
 * through the app one step at a time. Each `Onboarding.Step` either
 * spotlights a target element (the card sits next to it, the rest of the
 * screen is dimmed by `Onboarding.Overlay`) or, without a target, shows the
 * card centered like a modal.
 *
 * State-only: renders no DOM, so there is no `as`, `className`, `classNames`
 * or `slotProps`. Style the parts.
 */
export interface OnboardingProps
  // Spar Tour root: open + active-step state pairs, the finish callback and
  // behavior switches. Every Spar Tour root prop is exposed; the wrapper adds
  // only the visual `type` and the `labels`.
  extends Pick<
    SparTourProps,
    | 'id'
    | 'open'
    | 'defaultOpen'
    | 'onOpenChange'
    | 'active'
    | 'defaultActive'
    | 'onActiveChange'
    | 'onFinish'
    | 'modal'
    | 'keyboardNavigation'
    | 'closeOnEscape'
    | 'children'
  > {
  /**
   * Card surface for every step.
   * @defaultValue 'basic'
   */
  type?: OnboardingType;
  /**
   * Button, progress and close-button strings, merged key by key over the
   * English defaults (and provider `defaultProps.labels`).
   */
  labels?: Partial<OnboardingLabels>;
}

/**
 * One step. Renders no DOM: its children (an `Onboarding.Content`) show only
 * while it is the active step. Steps are numbered in the order they mount.
 */
export type OnboardingStepProps =
  // Spar TourStep: target and placement. All of its props are exposed.
  Pick<SparTourStepProps, 'target' | 'side' | 'align' | 'sideOffset' | 'scrollIntoView' | 'children'>;

export interface OnboardingOverlayOwnProps {
  /** Per-slot extra classes. */
  classNames?: ClassNamesMap<OnboardingOverlaySlot>;
  /** Per-slot HTML-attribute overrides. */
  slotProps?: SlotPropsMap<OnboardingOverlaySlot>;
}

/**
 * The dimmed backdrop with a spotlight cutout around the active step's
 * target (whole screen dimmed on a centered step).
 */
export type OnboardingOverlayProps<T extends ElementType = 'svg'> = PolymorphicProps<
  'svg',
  T,
  OnboardingOverlayOwnProps &
    // Spar TourOverlay cutout geometry, target click-through and portal
    // container. Nothing excluded.
    Pick<SparTourOverlayProps, 'padding' | 'radius' | 'allowTargetInteraction' | 'container'>
>;

export interface OnboardingContentOwnProps {
  /** Per-slot extra classes. */
  classNames?: ClassNamesMap<OnboardingContentSlot>;
  /** Per-slot HTML-attribute overrides. */
  slotProps?: SlotPropsMap<OnboardingContentSlot>;
}

/**
 * The step card. Next to the target (`data-side`) or centered on screen
 * (`data-placement="center"`, the wider modal layout).
 */
export type OnboardingContentProps<T extends ElementType = 'div'> = PolymorphicProps<
  'div',
  T,
  OnboardingContentOwnProps &
    // Spar TourContent portal container and focus / Escape hooks. Nothing
    // excluded.
    Pick<SparTourContentProps, 'container' | 'onOpenAutoFocus' | 'onEscapeKeyDown'>
>;

export interface OnboardingArrowOwnProps {
  /** Per-slot extra classes. */
  classNames?: ClassNamesMap<OnboardingArrowSlot>;
  /** Per-slot HTML-attribute overrides. */
  slotProps?: SlotPropsMap<OnboardingArrowSlot>;
}

/** Pointer on the card edge facing the target. Not rendered on centered steps. */
export type OnboardingArrowProps<T extends ElementType = 'svg'> = PolymorphicProps<'svg', T, OnboardingArrowOwnProps>;

export interface OnboardingHeaderOwnProps {
  /**
   * Band treatment.
   * @defaultValue 'basic'
   */
  headerType?: OnboardingHeaderType;
  /** `Onboarding.Icon`, `Onboarding.Title`, badges, `Onboarding.Close`. */
  children?: ReactNode;
  /** Per-slot extra classes. */
  classNames?: ClassNamesMap<OnboardingHeaderSlot>;
  /** Per-slot HTML-attribute overrides. */
  slotProps?: SlotPropsMap<OnboardingHeaderSlot>;
}

export type OnboardingHeaderProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T, OnboardingHeaderOwnProps>;

export interface OnboardingIconOwnProps {
  /** The icon. */
  children?: ReactNode;
  /** Per-slot extra classes. */
  classNames?: ClassNamesMap<OnboardingIconSlot>;
  /** Per-slot HTML-attribute overrides. */
  slotProps?: SlotPropsMap<OnboardingIconSlot>;
}

/** The framed sign icon before the title. `aria-hidden`: the title names the step. */
export type OnboardingIconProps<T extends ElementType = 'span'> = PolymorphicProps<'span', T, OnboardingIconOwnProps>;

export interface OnboardingTitleOwnProps {
  /** Title content. */
  children?: ReactNode;
  /** Per-slot extra classes. */
  classNames?: ClassNamesMap<OnboardingTitleSlot>;
  /** Per-slot HTML-attribute overrides. */
  slotProps?: SlotPropsMap<OnboardingTitleSlot>;
}

/** Step title; names the card (`aria-labelledby`). An `h2` by default. */
export type OnboardingTitleProps<T extends ElementType = 'h2'> = PolymorphicProps<'h2', T, OnboardingTitleOwnProps>;

export interface OnboardingCloseOwnProps {
  /** Per-slot extra classes. */
  classNames?: ClassNamesMap<OnboardingCloseSlot>;
  /** Per-slot HTML-attribute overrides. */
  slotProps?: SlotPropsMap<OnboardingCloseSlot>;
}

/**
 * Closes (skips) the tour. Icon-only by default, named by `labels.close`.
 */
export type OnboardingCloseProps<T extends ElementType = 'button'> = PolymorphicProps<
  'button',
  T,
  OnboardingCloseOwnProps &
    // Spar TourClose children (also the render-prop form with the step
    // state). Button behavior props are not picked: it is always enabled.
    Pick<SparTourCloseProps, 'children'>
>;

export interface OnboardingBodyOwnProps {
  /** `Onboarding.Media`, `Onboarding.Description`, any content. */
  children?: ReactNode;
  /** Per-slot extra classes. */
  classNames?: ClassNamesMap<OnboardingBodySlot>;
  /** Per-slot HTML-attribute overrides. */
  slotProps?: SlotPropsMap<OnboardingBodySlot>;
}

export type OnboardingBodyProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T, OnboardingBodyOwnProps>;

export interface OnboardingMediaOwnProps {
  /** An `img`, `video` or `svg`; it fills the box. */
  children?: ReactNode;
  /** Per-slot extra classes. */
  classNames?: ClassNamesMap<OnboardingMediaSlot>;
  /** Per-slot HTML-attribute overrides. */
  slotProps?: SlotPropsMap<OnboardingMediaSlot>;
}

/** Cover image / video box at the top of the body (rounded, cropped). */
export type OnboardingMediaProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T, OnboardingMediaOwnProps>;

export interface OnboardingDescriptionOwnProps {
  /** Description content. */
  children?: ReactNode;
  /** Per-slot extra classes. */
  classNames?: ClassNamesMap<OnboardingDescriptionSlot>;
  /** Per-slot HTML-attribute overrides. */
  slotProps?: SlotPropsMap<OnboardingDescriptionSlot>;
}

/** Step text; describes the card (`aria-describedby`). A `p` by default. */
export type OnboardingDescriptionProps<T extends ElementType = 'p'> = PolymorphicProps<'p', T, OnboardingDescriptionOwnProps>;

export interface OnboardingFooterOwnProps {
  /**
   * Band treatment.
   * @defaultValue 'basic'
   */
  footerType?: OnboardingFooterType;
  /** `Onboarding.Progress` and `Onboarding.Actions`. */
  children?: ReactNode;
  /** Per-slot extra classes. */
  classNames?: ClassNamesMap<OnboardingFooterSlot>;
  /** Per-slot HTML-attribute overrides. */
  slotProps?: SlotPropsMap<OnboardingFooterSlot>;
}

export type OnboardingFooterProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T, OnboardingFooterOwnProps>;

export interface OnboardingProgressOwnProps {
  /**
   * Indicator style: `'text'` ("Step 1/5"), `'slider'` (01 ▬── 05),
   * `'dot'` (pill + dots) or `'stepper'` (rings).
   * @defaultValue 'slider'
   */
  type?: OnboardingProgressType;
  /** Per-slot extra classes. */
  classNames?: ClassNamesMap<OnboardingProgressSlot>;
  /** Per-slot HTML-attribute overrides. */
  slotProps?: SlotPropsMap<OnboardingProgressSlot>;
}

/**
 * Where the user is in the tour. Reads the active step and the step count
 * from the root; announced as one image named by `labels.progress`.
 */
export type OnboardingProgressProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T, OnboardingProgressOwnProps>;

export interface OnboardingActionsOwnProps {
  /** `Onboarding.Prev`, `Onboarding.Next`, extra buttons. */
  children?: ReactNode;
  /** Per-slot extra classes. */
  classNames?: ClassNamesMap<OnboardingActionsSlot>;
  /** Per-slot HTML-attribute overrides. */
  slotProps?: SlotPropsMap<OnboardingActionsSlot>;
}

export type OnboardingActionsProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T, OnboardingActionsOwnProps>;

export interface OnboardingNavButtonOwnProps {
  /**
   * Button variant. Defaults follow the card `type`.
   */
  variant?: ButtonVariant;
  /**
   * Button appearance.
   */
  appearance?: ButtonAppearance;
}

export interface OnboardingPrevOwnProps extends OnboardingNavButtonOwnProps {
  /** Per-slot extra classes. */
  classNames?: ClassNamesMap<OnboardingPrevSlot>;
  /** Per-slot HTML-attribute overrides. */
  slotProps?: SlotPropsMap<OnboardingPrevSlot>;
}

/**
 * Previous step, a small text Takeoff Button labelled `labels.prev`.
 * Not rendered on the first step.
 */
export type OnboardingPrevProps<T extends ElementType = 'button'> = PolymorphicProps<
  'button',
  T,
  OnboardingPrevOwnProps &
    // Spar TourPrev children (also the render-prop form with the step state).
    Pick<SparTourPrevProps, 'children'>
>;

export interface OnboardingNextOwnProps extends OnboardingNavButtonOwnProps {
  /** Per-slot extra classes. */
  classNames?: ClassNamesMap<OnboardingNextSlot>;
  /** Per-slot HTML-attribute overrides. */
  slotProps?: SlotPropsMap<OnboardingNextSlot>;
}

/**
 * Next step, a small primary Takeoff Button labelled `labels.next`, or
 * `labels.finish` on the last step, where it finishes the tour.
 */
export type OnboardingNextProps<T extends ElementType = 'button'> = PolymorphicProps<
  'button',
  T,
  OnboardingNextOwnProps &
    // Spar TourNext children (also the render-prop form with the step state).
    Pick<SparTourNextProps, 'children'>
>;

declare module '../../core/theme' {
  interface ComponentThemeRegistry {
    Onboarding: StateOnlyComponentThemeConfig<OnboardingProps>;
    OnboardingStep: StateOnlyComponentThemeConfig<OnboardingStepProps>;
    OnboardingOverlay: import('../../core').ComponentThemeConfig<OnboardingOverlayProps, OnboardingOverlaySlot>;
    OnboardingContent: import('../../core').ComponentThemeConfig<OnboardingContentProps, OnboardingContentSlot>;
    OnboardingArrow: import('../../core').ComponentThemeConfig<OnboardingArrowProps, OnboardingArrowSlot>;
    OnboardingHeader: import('../../core').ComponentThemeConfig<OnboardingHeaderProps, OnboardingHeaderSlot>;
    OnboardingIcon: import('../../core').ComponentThemeConfig<OnboardingIconProps, OnboardingIconSlot>;
    OnboardingTitle: import('../../core').ComponentThemeConfig<OnboardingTitleProps, OnboardingTitleSlot>;
    OnboardingClose: import('../../core').ComponentThemeConfig<OnboardingCloseProps, OnboardingCloseSlot>;
    OnboardingBody: import('../../core').ComponentThemeConfig<OnboardingBodyProps, OnboardingBodySlot>;
    OnboardingMedia: import('../../core').ComponentThemeConfig<OnboardingMediaProps, OnboardingMediaSlot>;
    OnboardingDescription: import('../../core').ComponentThemeConfig<OnboardingDescriptionProps, OnboardingDescriptionSlot>;
    OnboardingFooter: import('../../core').ComponentThemeConfig<OnboardingFooterProps, OnboardingFooterSlot>;
    OnboardingProgress: import('../../core').ComponentThemeConfig<OnboardingProgressProps, OnboardingProgressSlot>;
    OnboardingActions: import('../../core').ComponentThemeConfig<OnboardingActionsProps, OnboardingActionsSlot>;
    OnboardingPrev: import('../../core').ComponentThemeConfig<OnboardingPrevProps, OnboardingPrevSlot>;
    OnboardingNext: import('../../core').ComponentThemeConfig<OnboardingNextProps, OnboardingNextSlot>;
  }
}
