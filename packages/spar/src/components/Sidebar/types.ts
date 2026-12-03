import type { ElementType, ReactNode } from 'react';
import type { PolymorphicProps } from '../../types';
import type { CollapsibleOwnProps } from '../Collapsible/types';

/**
 * State a sidebar exposes to its parts and to `useSidebarContext`.
 */
export interface SidebarContextValue {
  /** Whether the sidebar shows its icon-only rail. */
  collapsed: boolean;
  /** Sets the collapsed state (fires `onCollapsedChange`). */
  setCollapsed: (collapsed: boolean) => void;
  /** Flips the collapsed state. */
  toggle: () => void;
  /** `id` of the root element, referenced by the trigger's `aria-controls`. */
  sidebarId: string;
}

export interface SidebarOwnProps {
  /** Controlled collapsed state. */
  'collapsed'?: boolean;
  /**
   * Initial collapsed state when uncontrolled.
   * @defaultValue false
   */
  'defaultCollapsed'?: boolean;
  /** Fires once per collapsed-state change, controlled or not. */
  'onCollapsedChange'?: (collapsed: boolean) => void;
  /**
   * Accessible name of the navigation landmark.
   * @defaultValue 'Sidebar'
   */
  'aria-label'?: string;
}

/**
 * Props for the Sidebar root: a navigation landmark (`nav` by default) that
 * owns the collapsed state and arrow-key movement between its items.
 */
export type SidebarProps<T extends ElementType = 'nav'> = PolymorphicProps<'nav', T, SidebarOwnProps>;

/**
 * Render props of `SidebarTrigger`'s function children.
 */
export interface SidebarTriggerRenderProps {
  collapsed: boolean;
}

export interface SidebarTriggerOwnProps {
  /** Content, or a function of the collapsed state. */
  children?: ReactNode | ((state: SidebarTriggerRenderProps) => ReactNode);
}

/**
 * Props for SidebarTrigger: the button that collapses and expands the sidebar.
 */
export type SidebarTriggerProps<T extends ElementType = 'button'> = PolymorphicProps<'button', T, SidebarTriggerOwnProps>;

/**
 * Props for SidebarGroup: a `role="group"` of items, named by its
 * `SidebarGroupLabel` when one is rendered.
 */
export type SidebarGroupProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T>;

/**
 * Props for SidebarGroupLabel: the visible heading that names its group.
 */
export type SidebarGroupLabelProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T>;

export interface SidebarItemOwnProps {
  /**
   * Marks the item as the current page (`aria-current="page"`).
   * @defaultValue false
   */
  current?: boolean;
  /**
   * Disables the item. A `button` gets `disabled`; any other element gets
   * `aria-disabled`, leaves the tab order, loses its `href` and cancels clicks.
   * @defaultValue false
   */
  disabled?: boolean;
}

/**
 * Props for SidebarItem: one navigation entry, a link (`a`) by default.
 */
export type SidebarItemProps<T extends ElementType = 'a'> = PolymorphicProps<'a', T, SidebarItemOwnProps>;

/**
 * Props for SidebarSubmenu: an item that discloses nested items. Built on
 * `Collapsible`, so `open` / `defaultOpen` / `onOpenChange` / `disabled` mean
 * the same there.
 */
export type SidebarSubmenuProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T, Pick<CollapsibleOwnProps, 'open' | 'defaultOpen' | 'onOpenChange' | 'disabled'>>;

/**
 * Render props of `SidebarSubmenuTrigger`'s function children.
 */
export interface SidebarSubmenuTriggerRenderProps {
  /** Whether the nested items are shown (always `false` while the sidebar is collapsed). */
  isOpen: boolean;
  disabled: boolean;
}

export interface SidebarSubmenuTriggerOwnProps {
  /** Content, or a function of the disclosure state. */
  children?: ReactNode | ((state: SidebarSubmenuTriggerRenderProps) => ReactNode);
}

/**
 * Props for SidebarSubmenuTrigger: the item-like button that shows and hides
 * the nested items. While the sidebar is collapsed it expands the sidebar and
 * opens the submenu instead of toggling.
 */
export type SidebarSubmenuTriggerProps<T extends ElementType = 'button'> = PolymorphicProps<'button', T, SidebarSubmenuTriggerOwnProps>;

/**
 * Props for SidebarSubmenuContent: holds the nested items. Not rendered while
 * the submenu is closed or the sidebar is collapsed.
 */
export type SidebarSubmenuContentProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T>;

/**
 * @internal
 */
export interface SidebarGroupContextValue {
  labelId: string;
  setHasLabel: (hasLabel: boolean) => void;
}
