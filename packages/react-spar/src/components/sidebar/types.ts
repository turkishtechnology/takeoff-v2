import type { ElementType, ReactNode } from 'react';
import type {
  PolymorphicProps,
  SidebarItemProps as SparSidebarItemProps,
  SidebarProps as SparSidebarProps,
  SidebarSubmenuProps as SparSidebarSubmenuProps,
  SidebarSubmenuTriggerProps as SparSidebarSubmenuTriggerProps,
  SidebarTriggerProps as SparSidebarTriggerProps,
} from '@turkish-technology/spar';

import type { ClassNamesMap, SlotPropsMap } from '../../core';

/** Item size scale (Figma `size`). */
export type SidebarSize = 'small' | 'base' | 'large';

/**
 * Band style of `Sidebar.Header` / `Sidebar.Footer` (Figma `type`):
 * `basic` is plain, `divided` adds a separating border, `light` a light
 * background, `dark` and `primary` a filled band with light content.
 */
export type SidebarBandType = 'basic' | 'divided' | 'light' | 'dark' | 'primary';

/**
 * User-facing strings of a Sidebar. Empty and whitespace-only values fall back
 * to the default.
 */
export interface SidebarLabels {
  /** Accessible name of the navigation landmark. @defaultValue 'Sidebar' */
  landmark: string;
  /** Accessible name of `Sidebar.Trigger` while expanded. @defaultValue 'Collapse sidebar' */
  collapse: string;
  /** Accessible name of `Sidebar.Trigger` while collapsed. @defaultValue 'Expand sidebar' */
  expand: string;
}

/** State handed to the function children of `Sidebar.Header` / `Sidebar.Footer`. */
export interface SidebarRenderProps {
  collapsed: boolean;
}

export type SidebarSlot = 'root';
export type SidebarHeaderSlot = 'root';
export type SidebarTriggerSlot = 'root';
export type SidebarSearchSlot = 'root';
export type SidebarContentSlot = 'root';
export type SidebarGroupSlot = 'root';
export type SidebarGroupLabelSlot = 'root';
export type SidebarItemSlot = 'root' | 'startContent' | 'label' | 'endContent';
export type SidebarSubmenuSlot = 'root';
export type SidebarSubmenuTriggerSlot = 'root' | 'startContent' | 'label' | 'indicator';
export type SidebarSubmenuContentSlot = 'root';
export type SidebarFooterSlot = 'root';

interface PartOwnProps<TSlot extends string> {
  /** Per-slot class name overrides. */
  classNames?: ClassNamesMap<TSlot>;
  /** Per-slot HTML attribute overrides. */
  slotProps?: SlotPropsMap<TSlot>;
}

export interface SidebarOwnProps extends PartOwnProps<SidebarSlot> {
  /**
   * Size of the items. Emitted as `data-size`.
   * @defaultValue 'base'
   */
  size?: SidebarSize;
  /** Per-key overrides of the user-facing strings, merged over provider `defaultProps.labels`. */
  labels?: Partial<SidebarLabels>;
}

export type SidebarProps<T extends ElementType = 'nav'> = PolymorphicProps<
  'nav',
  T,
  SidebarOwnProps &
    // Spar Sidebar collapsed state. `aria-label` is not picked as a prop of
    // its own: it comes from `labels.landmark` unless set directly.
    Pick<SparSidebarProps, 'collapsed' | 'defaultCollapsed' | 'onCollapsedChange'>
>;

export interface SidebarBandOwnProps<TSlot extends string> extends PartOwnProps<TSlot> {
  /**
   * Band style. Emitted as `data-type`.
   * @defaultValue 'basic'
   */
  type?: SidebarBandType;
  /** Content, or a function of the collapsed state (e.g. a logo mark while collapsed). */
  children?: ReactNode | ((state: SidebarRenderProps) => ReactNode);
}

export type SidebarHeaderProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T, SidebarBandOwnProps<SidebarHeaderSlot>>;

export type SidebarFooterProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T, SidebarBandOwnProps<SidebarFooterSlot>>;

export type SidebarTriggerProps<T extends ElementType = 'button'> = PolymorphicProps<
  'button',
  T,
  PartOwnProps<SidebarTriggerSlot> &
    // Spar trigger children, so the render-prop form (`({ collapsed }) => …`)
    // replaces the default chevron. Nothing else is picked: the toggle wiring
    // is Spar's.
    Pick<SparSidebarTriggerProps, 'children'>
>;

export interface SidebarSearchOwnProps extends PartOwnProps<SidebarSearchSlot> {
  /** The search control, typically a Takeoff `Input`. */
  children?: ReactNode;
}

export type SidebarSearchProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T, SidebarSearchOwnProps>;

export interface SidebarContentOwnProps extends PartOwnProps<SidebarContentSlot> {
  /** Groups and items. */
  children?: ReactNode;
}

export type SidebarContentProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T, SidebarContentOwnProps>;

export type SidebarGroupProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T, PartOwnProps<SidebarGroupSlot>>;

export type SidebarGroupLabelProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T, PartOwnProps<SidebarGroupLabelSlot>>;

export interface SidebarItemOwnProps extends PartOwnProps<SidebarItemSlot> {
  /** Content before the label, typically an icon. Stays visible while collapsed. */
  startContent?: ReactNode;
  /** Content after the label, such as a badge or a chevron. Hidden while collapsed. */
  endContent?: ReactNode;
  /** The label. Visually hidden while collapsed, where it stays the accessible name. */
  children?: ReactNode;
}

export type SidebarItemProps<T extends ElementType = 'a'> = PolymorphicProps<
  'a',
  T,
  SidebarItemOwnProps &
    // Spar item state: `current` (aria-current) and `disabled`. Nothing is
    // excluded.
    Pick<SparSidebarItemProps, 'current' | 'disabled'>
>;

export type SidebarSubmenuProps<T extends ElementType = 'div'> = PolymorphicProps<
  'div',
  T,
  PartOwnProps<SidebarSubmenuSlot> &
    // Spar submenu (Collapsible) open state and disabling. Collapsible's ids
    // are not exposed: the trigger and content wire themselves.
    Pick<SparSidebarSubmenuProps, 'open' | 'defaultOpen' | 'onOpenChange' | 'disabled'>
>;

export interface SidebarSubmenuTriggerOwnProps extends PartOwnProps<SidebarSubmenuTriggerSlot> {
  /** Content before the label, typically an icon. Stays visible while collapsed. */
  startContent?: ReactNode;
}

export type SidebarSubmenuTriggerProps<T extends ElementType = 'button'> = PolymorphicProps<
  'button',
  T,
  SidebarSubmenuTriggerOwnProps &
    // Spar trigger children (plain or a function of `{ isOpen, disabled }`)
    // become the label. The disclosure wiring is Spar's; nothing else is picked.
    Pick<SparSidebarSubmenuTriggerProps, 'children'>
>;

export interface SidebarSubmenuContentOwnProps extends PartOwnProps<SidebarSubmenuContentSlot> {
  /** The nested items. */
  children?: ReactNode;
}

export type SidebarSubmenuContentProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T, SidebarSubmenuContentOwnProps>;

declare module '../../core/theme' {
  interface ComponentThemeRegistry {
    Sidebar: import('../../core').ComponentThemeConfig<SidebarProps>;
    SidebarHeader: import('../../core').ComponentThemeConfig<SidebarHeaderProps>;
    SidebarTrigger: import('../../core').ComponentThemeConfig<SidebarTriggerProps>;
    SidebarSearch: import('../../core').ComponentThemeConfig<SidebarSearchProps>;
    SidebarContent: import('../../core').ComponentThemeConfig<SidebarContentProps>;
    SidebarGroup: import('../../core').ComponentThemeConfig<SidebarGroupProps>;
    SidebarGroupLabel: import('../../core').ComponentThemeConfig<SidebarGroupLabelProps>;
    SidebarItem: import('../../core').ComponentThemeConfig<SidebarItemProps, SidebarItemSlot>;
    SidebarSubmenu: import('../../core').ComponentThemeConfig<SidebarSubmenuProps>;
    SidebarSubmenuTrigger: import('../../core').ComponentThemeConfig<SidebarSubmenuTriggerProps, SidebarSubmenuTriggerSlot>;
    SidebarSubmenuContent: import('../../core').ComponentThemeConfig<SidebarSubmenuContentProps>;
    SidebarFooter: import('../../core').ComponentThemeConfig<SidebarFooterProps>;
  }
}
