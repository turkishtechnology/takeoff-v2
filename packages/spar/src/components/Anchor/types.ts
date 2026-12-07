import type { ElementType } from 'react';
import type { PolymorphicProps } from '../../types';

/**
 * How a link press writes its hash into the browser history.
 * `'push'` adds an entry (Back returns to the previous section), `'replace'`
 * rewrites the current one, `'none'` leaves the URL alone.
 */
export type AnchorHashMode = 'push' | 'replace' | 'none';

/**
 * Scroll container the anchor spies on and scrolls.
 */
export type AnchorContainer = HTMLElement | Window;

/**
 * Context value shared by the Anchor parts
 * @internal
 */
export interface AnchorContextValue {
  /** `href` of the current section (`''` when none is current) */
  value: string;
  /** Registers a link so its target takes part in the scroll spy */
  registerLink: (href: string) => void;
  /** Removes a link from the scroll spy */
  unregisterLink: (href: string) => void;
  /**
   * Scrolls to the section `href` points at, makes it the current one and
   * writes the hash. Returns `false` when the page has no such section.
   */
  scrollTo: (href: string) => boolean;
}

/**
 * Own props for Anchor
 */
export interface AnchorOwnProps {
  /**
   * Controlled `href` of the current section (e.g. `'#install'`; `''` for
   * none). The scroll spy keeps reporting through `onValueChange`; while
   * `value` is set it decides which link reads as current.
   */
  value?: string;
  /**
   * Initial current section for uncontrolled usage. The scroll spy replaces it
   * on the first measurement.
   * @defaultValue ''
   */
  defaultValue?: string;
  /**
   * Called when the current section changes: as the container scrolls past a
   * section, or when a link is pressed. `''` means no section is current.
   * @param value - `href` of the new current section
   */
  onValueChange?: (value: string) => void;
  /**
   * Distance in px from the top of the container to the activation line. A
   * section becomes current once its top crosses the line, and a link press
   * scrolls its section to the line. Set it to the height of a sticky header.
   * @defaultValue 0
   */
  offset?: number;
  /**
   * Tolerance in px below the activation line within which a section already
   * counts as reached.
   * @defaultValue 5
   */
  bounds?: number;
  /**
   * Returns the scroll container holding the sections.
   * @defaultValue () => window
   */
  getContainer?: () => AnchorContainer | null | undefined;
  /**
   * How a link press scrolls. `'smooth'` falls back to `'auto'` when the user
   * prefers reduced motion.
   * @defaultValue 'smooth'
   */
  scrollBehavior?: 'smooth' | 'auto';
  /**
   * How a link press writes its hash into the browser history.
   * @defaultValue 'push'
   */
  hashMode?: AnchorHashMode;
}

/**
 * Props for Anchor
 * @remarks Navigation landmark (`<nav>`) that tracks which of its in-page sections is current
 */
export type AnchorProps<T extends ElementType = 'nav'> = PolymorphicProps<'nav', T, AnchorOwnProps>;

/**
 * Own props for AnchorLink
 */
export interface AnchorLinkOwnProps {
  /**
   * In-page target as a fragment (`'#install'`). Hrefs that are not
   * fragments navigate as plain links and never become current.
   */
  href: string;
  /**
   * Makes the link inert: it loses `href`, is skipped by Tab, and carries
   * `aria-disabled` and `data-disabled`.
   * @defaultValue false
   */
  disabled?: boolean;
}

/**
 * Props for AnchorLink
 * @remarks Link to an in-page section; marked `aria-current="location"` while its section is current
 */
export type AnchorLinkProps<T extends ElementType = 'a'> = PolymorphicProps<'a', T, AnchorLinkOwnProps>;
