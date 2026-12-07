import type { ElementType, ReactNode } from 'react';
import type { AnchorContainer, AnchorHashMode, AnchorLinkProps as SparAnchorLinkProps, AnchorProps as SparAnchorProps, PolymorphicProps } from '@turkish-technology/spar';

import type { ClassNamesMap, SlotPropsMap } from '../../core';

/**
 * Density scale. Sets the link padding, gap and type size (`large` 16px,
 * `base` 14px, `small` 12px text; nested links one step smaller).
 */
export type AnchorSize = 'small' | 'base' | 'large';

/**
 * Side of the track and the current-section indicator. `'start'` draws them
 * before the links (left in LTR), `'end'` after them, with the links aligned
 * to that side.
 */
export type AnchorPlacement = 'start' | 'end';

export type { AnchorContainer, AnchorHashMode };

export type AnchorSlot = 'root' | 'list';
export type AnchorLinkSlot = 'root' | 'item' | 'content' | 'label';
export type AnchorGroupSlot = 'root' | 'item';

export interface AnchorOwnProps {
  /**
   * Density scale. Emitted as `data-size` on the root; the recipe sizes every
   * link from there.
   * @defaultValue 'base'
   */
  'size'?: AnchorSize;
  /**
   * Side of the track and the indicator. Emitted as `data-placement`.
   * @defaultValue 'start'
   */
  'placement'?: AnchorPlacement;
  /**
   * Accessible name of the navigation landmark.
   * @defaultValue 'On this page'
   */
  'aria-label'?: string;
  /** Per-slot class name overrides. */
  'classNames'?: ClassNamesMap<AnchorSlot>;
  /** Per-slot HTML attribute overrides. */
  'slotProps'?: SlotPropsMap<AnchorSlot>;
}

export type AnchorProps<T extends ElementType = 'nav'> = PolymorphicProps<
  'nav',
  T,
  AnchorOwnProps &
    // Spar Anchor behavior surface: the current section (controlled /
    // uncontrolled, reported by the scroll spy), the activation line, the
    // scroll container, and how a link press scrolls and writes the hash.
    // Nothing on Spar's root is excluded; the rest is the `<nav>`'s own props.
    Pick<SparAnchorProps, 'value' | 'defaultValue' | 'onValueChange' | 'offset' | 'bounds' | 'getContainer' | 'scrollBehavior' | 'hashMode'>
>;

export interface AnchorLinkOwnProps {
  /**
   * Content rendered before the label, typically an icon. Wrapped in the
   * `content` slot and hidden from assistive technology.
   */
  startContent?: ReactNode;
  /**
   * Content rendered after the label, such as a count. Wrapped in the
   * `content` slot and hidden from assistive technology: put anything it
   * means into the label.
   */
  endContent?: ReactNode;
  /** Per-slot class name overrides. */
  classNames?: ClassNamesMap<AnchorLinkSlot>;
  /** Per-slot HTML attribute overrides. */
  slotProps?: SlotPropsMap<AnchorLinkSlot>;
}

export type AnchorLinkProps<T extends ElementType = 'a'> = PolymorphicProps<
  'a',
  T,
  AnchorLinkOwnProps &
    // Spar AnchorLink surface: the section fragment it points at (`href`,
    // registered with the scroll spy) and the inert state. `aria-current` /
    // `data-active` are Spar's and not re-declared; the anchor's own props
    // (`onClick`, …) pass through, and a consumer `onClick` runs before Spar
    // scrolls (`preventDefault()` cancels it).
    Pick<SparAnchorLinkProps, 'href' | 'disabled'>
>;

export interface AnchorGroupOwnProps {
  /** Per-slot class name overrides. */
  classNames?: ClassNamesMap<AnchorGroupSlot>;
  /** Per-slot HTML attribute overrides. */
  slotProps?: SlotPropsMap<AnchorGroupSlot>;
}

export type AnchorGroupProps<T extends ElementType = 'ul'> = PolymorphicProps<'ul', T, AnchorGroupOwnProps>;

declare module '../../core/theme' {
  interface ComponentThemeRegistry {
    Anchor: import('../../core').ComponentThemeConfig<AnchorProps, AnchorSlot>;
    AnchorLink: import('../../core').ComponentThemeConfig<AnchorLinkProps, AnchorLinkSlot>;
    AnchorGroup: import('../../core').ComponentThemeConfig<AnchorGroupProps, AnchorGroupSlot>;
  }
}
