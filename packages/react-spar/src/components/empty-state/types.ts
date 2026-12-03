import type { ElementType, ReactNode } from 'react';
import type { PolymorphicProps } from '@turkish-technology/spar';

import type { ClassNamesMap, SlotPropsMap } from '../../core';

/**
 * Surface treatment. `'basic'` has no surface; `'light'`, `'divided'`,
 * `'dark'` and `'primary'` add a filled, rounded, shadowed card.
 */
export type EmptyStateType = 'basic' | 'light' | 'divided' | 'dark' | 'primary';

/** Visual scale: illustration size, typography and spacing. */
export type EmptyStateSize = 'small' | 'base';

export type EmptyStateSlot = 'root';
export type EmptyStateIconSlot = 'root';
export type EmptyStateTitleSlot = 'root';
export type EmptyStateDescriptionSlot = 'root';
export type EmptyStateActionsSlot = 'root';

/**
 * Props owned by takeoff-v2. There is no Spar empty-state primitive to `Pick`
 * from — the whole surface is wrapper-owned (see the react-enhancement
 * rationale in `base.ts`).
 */
export interface EmptyStateOwnProps {
  /**
   * Surface treatment.
   * @defaultValue 'basic'
   */
  type?: EmptyStateType;
  /**
   * Visual scale: illustration size, typography and spacing.
   * @defaultValue 'base'
   */
  size?: EmptyStateSize;
  /** Content — `EmptyState.Icon`, `EmptyState.Title`, `EmptyState.Description` and `EmptyState.Actions`. */
  children?: ReactNode;
  /** Per-slot class name overrides. */
  classNames?: ClassNamesMap<EmptyStateSlot>;
  /** Per-slot HTML attribute overrides. */
  slotProps?: SlotPropsMap<EmptyStateSlot>;
}

/**
 * Public props for the EmptyState root, the block shown where content is
 * missing. It renders no role of its own: add `role="status"` when the block
 * replaces results in place and should be announced.
 */
export type EmptyStateProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T, EmptyStateOwnProps>;

export interface EmptyStateIconOwnProps {
  /** Illustration or icon — an `svg` or `img` fills the box. */
  children?: ReactNode;
  /** Per-slot class name overrides. */
  classNames?: ClassNamesMap<EmptyStateIconSlot>;
  /** Per-slot HTML attribute overrides. */
  slotProps?: SlotPropsMap<EmptyStateIconSlot>;
}

// `aria-hidden` by default — the title carries the message. Pass
// `aria-hidden={false}` for an informative image with its own `alt`.
export type EmptyStateIconProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T, EmptyStateIconOwnProps>;

export interface EmptyStateTitleOwnProps {
  /** Title content. */
  children?: ReactNode;
  /** Per-slot class name overrides. */
  classNames?: ClassNamesMap<EmptyStateTitleSlot>;
  /** Per-slot HTML attribute overrides. */
  slotProps?: SlotPropsMap<EmptyStateTitleSlot>;
}

// Defaults to `div`; pass `as="h2"` (etc.) to make the title a heading.
export type EmptyStateTitleProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T, EmptyStateTitleOwnProps>;

export interface EmptyStateDescriptionOwnProps {
  /** Description content. */
  children?: ReactNode;
  /** Per-slot class name overrides. */
  classNames?: ClassNamesMap<EmptyStateDescriptionSlot>;
  /** Per-slot HTML attribute overrides. */
  slotProps?: SlotPropsMap<EmptyStateDescriptionSlot>;
}

export type EmptyStateDescriptionProps<T extends ElementType = 'p'> = PolymorphicProps<'p', T, EmptyStateDescriptionOwnProps>;

export interface EmptyStateActionsOwnProps {
  /** Takeoff `Button`s. A `text`-appearance Button takes its own line under the others. */
  children?: ReactNode;
  /** Per-slot class name overrides. */
  classNames?: ClassNamesMap<EmptyStateActionsSlot>;
  /** Per-slot HTML attribute overrides. */
  slotProps?: SlotPropsMap<EmptyStateActionsSlot>;
}

export type EmptyStateActionsProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T, EmptyStateActionsOwnProps>;

declare module '../../core/theme' {
  interface ComponentThemeRegistry {
    EmptyState: import('../../core').ComponentThemeConfig<EmptyStateProps>;
    EmptyStateIcon: import('../../core').ComponentThemeConfig<EmptyStateIconProps>;
    EmptyStateTitle: import('../../core').ComponentThemeConfig<EmptyStateTitleProps>;
    EmptyStateDescription: import('../../core').ComponentThemeConfig<EmptyStateDescriptionProps>;
    EmptyStateActions: import('../../core').ComponentThemeConfig<EmptyStateActionsProps>;
  }
}
