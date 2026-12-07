import type { ElementType, ReactNode } from 'react';
import type { PolymorphicProps } from '@turkish-technology/spar';

import type { ClassNamesMap, SlotPropsMap } from '../../core';

/**
 * Colour. The four statuses draw a default icon; the palette colours need an
 * icon as children. `white` is meant for dark surfaces; `whiteOverlay` and
 * `darkOverlay` have a single filled look and ignore `appearance`.
 */
export type SignVariant =
  | 'info'
  | 'success'
  | 'warning'
  | 'danger'
  | 'primary'
  | 'secondary'
  | 'neutral'
  | 'verified'
  | 'purple'
  | 'cyan'
  | 'business'
  | 'teal'
  | 'white'
  | 'black'
  | 'whiteOverlay'
  | 'darkOverlay';

/** Container treatment (Figma `type`). */
export type SignAppearance = 'filled' | 'filledLight' | 'light' | 'outlined' | 'outlinedLight';

/** Box size: 16 / 20 / 24 / 32 / 40 / 48 / 64 px. */
export type SignSize = 'xxsmall' | 'xsmall' | 'small' | 'base' | 'large' | 'xlarge' | 'xxlarge';

export type SignSlot = 'root' | 'icon';

/**
 * Props owned by takeoff-v2. There is no Spar primitive to `Pick` from — the
 * whole surface is wrapper-owned (see the react-enhancement rationale in
 * `base.ts`).
 */
export interface SignOwnProps {
  /**
   * Colour. `info`, `success`, `warning` and `danger` draw a default icon.
   * @defaultValue 'info'
   */
  variant?: SignVariant;
  /**
   * Container treatment.
   * @defaultValue 'filled'
   */
  appearance?: SignAppearance;
  /**
   * Box size.
   * @defaultValue 'base'
   */
  size?: SignSize;
  /**
   * Fully rounded (circular) box.
   * @defaultValue false
   */
  rounded?: boolean;
  /** The icon — an `svg`, icon component or `img`. Replaces the status variant's default icon. */
  children?: ReactNode;
  /** Per-slot class name overrides. */
  classNames?: ClassNamesMap<SignSlot>;
  /** Per-slot HTML attribute overrides. */
  slotProps?: SlotPropsMap<SignSlot>;
}

/**
 * Public props for Sign, a compact icon in a coloured container. Decorative
 * (`aria-hidden`) by default; pass `aria-label` or `aria-labelledby` to expose
 * it as `role="img"`.
 */
export type SignProps<T extends ElementType = 'span'> = PolymorphicProps<'span', T, SignOwnProps>;

declare module '../../core/theme' {
  interface ComponentThemeRegistry {
    Sign: import('../../core').ComponentThemeConfig<SignProps, SignSlot>;
  }
}
