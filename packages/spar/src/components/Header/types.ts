import type { ElementType, ReactNode, RefObject } from 'react';
import type { PolymorphicProps } from '../../types';

/**
 * Context value shared by the Header parts
 * @internal
 */
export interface HeaderContextValue {
  /** Whether the collapsible navigation menu is open */
  isOpen: boolean;
  /** Sets the menu open state */
  setOpen: (open: boolean) => void;
  /** Id of the `HeaderNav` the menu toggle controls */
  navId: string;
  /** Whether a `HeaderNav` is mounted (the toggle only points at one that exists) */
  hasNav: boolean;
  /** Registers a mounted `HeaderNav` */
  setHasNav: (hasNav: boolean) => void;
  /** The menu toggle element, refocused when Escape closes the menu */
  toggleRef: RefObject<HTMLElement | null>;
}

/**
 * Own props for Header
 */
export interface HeaderOwnProps {
  /**
   * Base id for ARIA relationships. The navigation is `${id}-nav`.
   * Generated when omitted.
   */
  id?: string;
  /**
   * Controlled open state of the collapsible navigation menu (the menu a
   * `HeaderMenuToggle` shows on narrow screens).
   */
  open?: boolean;
  /**
   * Initial open state of the navigation menu for uncontrolled usage.
   * @defaultValue false
   */
  defaultOpen?: boolean;
  /**
   * Called when the navigation menu opens or closes: from the toggle, from
   * Escape inside the header, or when a `HeaderNavLink` is pressed while the
   * menu is open.
   * @param open - The new open state
   */
  onOpenChange?: (open: boolean) => void;
}

/**
 * Props for Header
 * @remarks Page banner landmark (`<header>`) that owns the navigation menu state
 */
export type HeaderProps<T extends ElementType = 'header'> = PolymorphicProps<'header', T, HeaderOwnProps>;

/**
 * Props for HeaderNav
 * @remarks Navigation landmark (`<nav>`) for the header links; the element the menu toggle controls
 */
export type HeaderNavProps<T extends ElementType = 'nav'> = PolymorphicProps<'nav', T>;

/**
 * Own props for HeaderNavLink
 */
export interface HeaderNavLinkOwnProps {
  /**
   * Marks the link as the current page: sets `aria-current="page"` (unless
   * `aria-current` is passed) and `data-active`.
   * @defaultValue false
   */
  active?: boolean;
}

/**
 * Props for HeaderNavLink
 * @remarks Navigation link; closes the open menu when pressed
 */
export type HeaderNavLinkProps<T extends ElementType = 'a'> = PolymorphicProps<'a', T, HeaderNavLinkOwnProps>;

/**
 * Render props provided to HeaderMenuToggle children
 */
export interface HeaderMenuToggleRenderProps {
  /** Whether the navigation menu is open */
  isOpen: boolean;
}

/**
 * Own props for HeaderMenuToggle
 */
export interface HeaderMenuToggleOwnProps {
  /**
   * Toggle content, or a render function receiving `{ isOpen }`
   */
  children?: ReactNode | ((props: HeaderMenuToggleRenderProps) => ReactNode);
}

/**
 * Props for HeaderMenuToggle
 * @remarks Button that opens and closes the navigation menu
 */
export type HeaderMenuToggleProps<T extends ElementType = 'button'> = PolymorphicProps<'button', T, HeaderMenuToggleOwnProps>;
