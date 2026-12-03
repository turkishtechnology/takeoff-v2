import type { ElementType, ReactNode } from 'react';
import type { DialogTriggerProps as SparDialogTriggerProps, PolymorphicProps } from '@turkish-technology/spar';

import type { ClassNamesMap, SlotPropsMap } from '../../core';

/**
 * Placement of the header and the sidebar. `'header'` runs the header across
 * the full width with the sidebar under it; `'sidebar'` runs the sidebar down
 * the full height with the header beside it.
 */
export type AppShellLayout = 'header' | 'sidebar';

/**
 * User-facing strings of an AppShell. Empty and whitespace-only values fall
 * back to the default.
 */
export interface AppShellLabels {
  /** Text of the skip link that jumps to `AppShell.Main`. @defaultValue 'Skip to main content' */
  skipToContent: string;
  /** Accessible name of the sidebar drawer on narrow screens. @defaultValue 'Navigation' */
  navigation: string;
  /** Accessible name of `AppShell.SidebarTrigger`. @defaultValue 'Open navigation' */
  openNavigation: string;
}

export type AppShellSlot = 'root' | 'skipLink';
export type AppShellHeaderSlot = 'root';
export type AppShellSidebarSlot = 'root' | 'overlay' | 'drawer';
export type AppShellMainSlot = 'root';
export type AppShellSidebarTriggerSlot = 'root';

interface PartOwnProps<TSlot extends string> {
  /** Per-slot class name overrides. */
  classNames?: ClassNamesMap<TSlot>;
  /** Per-slot HTML attribute overrides. */
  slotProps?: SlotPropsMap<TSlot>;
}

export interface AppShellOwnProps extends PartOwnProps<AppShellSlot> {
  /**
   * Placement of the header and the sidebar. Emitted as `data-layout`.
   * @defaultValue 'header'
   */
  layout?: AppShellLayout;
  /** Controlled open state of the sidebar drawer (narrow screens only). */
  sidebarOpen?: boolean;
  /**
   * Initial open state of the sidebar drawer when uncontrolled.
   * @defaultValue false
   */
  defaultSidebarOpen?: boolean;
  /** Fires when the sidebar drawer opens or closes. */
  onSidebarOpenChange?: (open: boolean) => void;
  /** Per-key overrides of the user-facing strings, merged over provider `defaultProps.labels`. */
  labels?: Partial<AppShellLabels>;
  /** `AppShell.Header`, `AppShell.Sidebar` and `AppShell.Main`. */
  children?: ReactNode;
}

export type AppShellProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T, AppShellOwnProps>;

export interface AppShellHeaderOwnProps extends PartOwnProps<AppShellHeaderSlot> {
  /** The page header, typically a Takeoff `Header`. */
  children?: ReactNode;
}

export type AppShellHeaderProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T, AppShellHeaderOwnProps>;

export interface AppShellSidebarOwnProps extends PartOwnProps<AppShellSidebarSlot> {
  /** The side navigation, typically a Takeoff `Sidebar`. */
  children?: ReactNode;
}

export type AppShellSidebarProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T, AppShellSidebarOwnProps>;

export interface AppShellMainOwnProps extends PartOwnProps<AppShellMainSlot> {
  /** The page content. */
  children?: ReactNode;
}

export type AppShellMainProps<T extends ElementType = 'main'> = PolymorphicProps<'main', T, AppShellMainOwnProps>;

export interface AppShellSidebarTriggerOwnProps extends PartOwnProps<AppShellSidebarTriggerSlot> {
  /**
   * Accessible name of the trigger. `aria-expanded` tells whether the drawer
   * is open.
   * @defaultValue labels.openNavigation
   */
  'aria-label'?: string;
}

export type AppShellSidebarTriggerProps<T extends ElementType = 'button'> = PolymorphicProps<
  'button',
  T,
  AppShellSidebarTriggerOwnProps &
    // Spar Dialog trigger children, so the render-prop form (`({ isOpen }) =>
    // …`) replaces the default icon. The toggle wiring (`aria-expanded`,
    // `aria-controls`, `data-state`) is Spar's and not re-declared.
    Pick<SparDialogTriggerProps, 'children'>
>;

declare module '../../core/theme' {
  interface ComponentThemeRegistry {
    AppShell: import('../../core').ComponentThemeConfig<AppShellProps, AppShellSlot>;
    AppShellHeader: import('../../core').ComponentThemeConfig<AppShellHeaderProps>;
    AppShellSidebar: import('../../core').ComponentThemeConfig<AppShellSidebarProps, AppShellSidebarSlot>;
    AppShellMain: import('../../core').ComponentThemeConfig<AppShellMainProps>;
    AppShellSidebarTrigger: import('../../core').ComponentThemeConfig<AppShellSidebarTriggerProps>;
  }
}
