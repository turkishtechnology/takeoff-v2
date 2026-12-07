import type { ElementType, ReactNode } from 'react';
import type {
  HeaderProps as SparHeaderProps,
  HeaderMenuToggleProps as SparHeaderMenuToggleProps,
  HeaderMenuToggleRenderProps,
  HeaderNavLinkProps as SparHeaderNavLinkProps,
  PolymorphicProps,
} from '@turkish-technology/spar';

import type { ClassNamesMap, SlotPropsMap } from '../../core';

/**
 * Density scale. Sets the bar height (`small` 56px, `base` 64px, `large`
 * 72px), the link padding and the action button size.
 */
export type HeaderSize = 'small' | 'base' | 'large';

/**
 * Main-bar layout. `'basic'` puts the navigation right after the brand;
 * `'distributed'` centres the bar's middle child (the navigation, or a search
 * field) between the brand and the actions.
 */
export type HeaderType = 'basic' | 'distributed';

/**
 * Navigation link style. `'basic'` marks the active link with an underline;
 * `'pill'` gives links a rounded background and the active one a bordered,
 * brand-coloured pill.
 */
export type HeaderNavVariant = 'basic' | 'pill';

/**
 * Colour of a `Header.Action` while it is open or pressed.
 */
export type HeaderActionVariant = 'primary' | 'info';

export type { HeaderMenuToggleRenderProps };

export type HeaderSlot = 'root';
export type HeaderBarSlot = 'root';
export type HeaderTopBarSlot = 'root';
export type HeaderSubBarSlot = 'root';
export type HeaderBrandSlot = 'root';
export type HeaderNavSlot = 'root';
export type HeaderNavLinkSlot = 'root' | 'content' | 'label';
export type HeaderActionsSlot = 'root';
export type HeaderActionSlot = 'root' | 'indicator';
export type HeaderMenuToggleSlot = 'root';

export interface HeaderOwnProps {
  /**
   * Density scale. Emitted as `data-size` on the root; the recipe sizes every
   * part from there.
   * @defaultValue 'base'
   */
  size?: HeaderSize;
  /**
   * Main-bar layout. Emitted as `data-type` on the root.
   * @defaultValue 'basic'
   */
  type?: HeaderType;
  /**
   * Keeps the header at the top of its scroll container
   * (`position: sticky`). Emitted as `data-sticky`.
   * @defaultValue false
   */
  sticky?: boolean;
  /** Per-slot class name overrides. */
  classNames?: ClassNamesMap<HeaderSlot>;
  /** Per-slot HTML attribute overrides. */
  slotProps?: SlotPropsMap<HeaderSlot>;
}

export type HeaderProps<T extends ElementType = 'header'> = PolymorphicProps<
  'header',
  T,
  HeaderOwnProps &
    // Spar Header state surface — the base id for the nav's id and the
    // controlled / uncontrolled open state of the collapsible navigation menu.
    // Everything else on Spar's root is the `<header>` element's own props.
    Pick<SparHeaderProps, 'id' | 'open' | 'defaultOpen' | 'onOpenChange'>
>;

interface HeaderLayoutOwnProps<TSlot extends string> {
  /** Per-slot class name overrides. */
  classNames?: ClassNamesMap<TSlot>;
  /** Per-slot HTML attribute overrides. */
  slotProps?: SlotPropsMap<TSlot>;
}

export type HeaderBarOwnProps = HeaderLayoutOwnProps<HeaderBarSlot>;
export type HeaderBarProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T, HeaderBarOwnProps>;

export type HeaderTopBarOwnProps = HeaderLayoutOwnProps<HeaderTopBarSlot>;
export type HeaderTopBarProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T, HeaderTopBarOwnProps>;

export type HeaderSubBarOwnProps = HeaderLayoutOwnProps<HeaderSubBarSlot>;
export type HeaderSubBarProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T, HeaderSubBarOwnProps>;

export type HeaderBrandOwnProps = HeaderLayoutOwnProps<HeaderBrandSlot>;
export type HeaderBrandProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T, HeaderBrandOwnProps>;

export type HeaderActionsOwnProps = HeaderLayoutOwnProps<HeaderActionsSlot>;
export type HeaderActionsProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T, HeaderActionsOwnProps>;

export interface HeaderNavOwnProps {
  /**
   * Link style. Emitted as `data-variant`.
   * @defaultValue 'basic'
   */
  'variant'?: HeaderNavVariant;
  /**
   * Accessible name of the navigation landmark. Give each nav in the header
   * its own name when there is more than one.
   * @defaultValue 'Main'
   */
  'aria-label'?: string;
  /** Per-slot class name overrides. */
  'classNames'?: ClassNamesMap<HeaderNavSlot>;
  /** Per-slot HTML attribute overrides. */
  'slotProps'?: SlotPropsMap<HeaderNavSlot>;
}

export type HeaderNavProps<T extends ElementType = 'nav'> = PolymorphicProps<'nav', T, HeaderNavOwnProps>;

export interface HeaderNavLinkOwnProps {
  /**
   * Content rendered before the label, typically an icon. Wrapped in the
   * `content` slot.
   */
  startContent?: ReactNode;
  /**
   * Content rendered after the label, typically a chevron for a link that
   * opens a menu. Wrapped in the `content` slot.
   */
  endContent?: ReactNode;
  /** Per-slot class name overrides. */
  classNames?: ClassNamesMap<HeaderNavLinkSlot>;
  /** Per-slot HTML attribute overrides. */
  slotProps?: SlotPropsMap<HeaderNavLinkSlot>;
}

export type HeaderNavLinkProps<T extends ElementType = 'a'> = PolymorphicProps<
  'a',
  T,
  HeaderNavLinkOwnProps &
    // Spar HeaderNavLink surface: the current-page flag (`aria-current="page"`
    // and `data-active`). The anchor's own props (`href`, `onClick`, …) pass
    // through as native attributes; Spar closes the open menu after the
    // consumer `onClick`, also when it called `preventDefault()` (router links).
    Pick<SparHeaderNavLinkProps, 'active'>
>;

export interface HeaderActionOwnProps {
  /**
   * Colour of the action while it is open (`data-state="open"`, e.g. as a
   * `Dropdown.Trigger` or `Popover.Trigger`) or pressed. Emitted as
   * `data-variant`.
   * @defaultValue 'primary'
   */
  variant?: HeaderActionVariant;
  /**
   * Circular instead of rounded-square. Emitted as `data-rounded`.
   * @defaultValue false
   */
  rounded?: boolean;
  /**
   * Shows a status dot in the corner (e.g. unread notifications). The dot is
   * decorative: say what it means in the action's `aria-label`.
   * @defaultValue false
   */
  indicator?: boolean;
  /** Icon to render. Icon-only: give the action an `aria-label`. */
  children?: ReactNode;
  /** Per-slot class name overrides. */
  classNames?: ClassNamesMap<HeaderActionSlot>;
  /** Per-slot HTML attribute overrides. */
  slotProps?: SlotPropsMap<HeaderActionSlot>;
}

export type HeaderActionProps<T extends ElementType = 'button'> = PolymorphicProps<'button', T, HeaderActionOwnProps>;

export interface HeaderMenuToggleOwnProps {
  /**
   * Accessible name of the toggle. `aria-expanded` tells whether the menu is
   * open, so the name stays the same in both states.
   * @defaultValue 'Menu'
   */
  'aria-label'?: string;
  /**
   * Replaces the default menu icon; a render function receives `{ isOpen }`.
   */
  'children'?: ReactNode | ((state: HeaderMenuToggleRenderProps) => ReactNode);
  /** Per-slot class name overrides. */
  'classNames'?: ClassNamesMap<HeaderMenuToggleSlot>;
  /** Per-slot HTML attribute overrides. */
  'slotProps'?: SlotPropsMap<HeaderMenuToggleSlot>;
}

export type HeaderMenuToggleProps<T extends ElementType = 'button'> = PolymorphicProps<
  'button',
  T,
  HeaderMenuToggleOwnProps &
    // Spar HeaderMenuToggle surface: an `aria-controls` override for a toggle
    // that drives something other than the header's own nav (e.g. a sidebar).
    // `aria-expanded`, `data-state` and the toggle itself are Spar-owned and
    // not re-declared.
    Pick<SparHeaderMenuToggleProps, 'aria-controls'>
>;

declare module '../../core/theme' {
  interface ComponentThemeRegistry {
    Header: import('../../core').ComponentThemeConfig<HeaderProps>;
    HeaderBar: import('../../core').ComponentThemeConfig<HeaderBarProps>;
    HeaderTopBar: import('../../core').ComponentThemeConfig<HeaderTopBarProps>;
    HeaderSubBar: import('../../core').ComponentThemeConfig<HeaderSubBarProps>;
    HeaderBrand: import('../../core').ComponentThemeConfig<HeaderBrandProps>;
    HeaderNav: import('../../core').ComponentThemeConfig<HeaderNavProps>;
    HeaderNavLink: import('../../core').ComponentThemeConfig<HeaderNavLinkProps, HeaderNavLinkSlot>;
    HeaderActions: import('../../core').ComponentThemeConfig<HeaderActionsProps>;
    HeaderAction: import('../../core').ComponentThemeConfig<HeaderActionProps, HeaderActionSlot>;
    HeaderMenuToggle: import('../../core').ComponentThemeConfig<HeaderMenuToggleProps>;
  }
}
