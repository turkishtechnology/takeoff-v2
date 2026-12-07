import type { ElementType, ReactNode } from 'react';
import type {
  MegaMenuContentProps as SparMegaMenuContentProps,
  MegaMenuItemProps as SparMegaMenuItemProps,
  MegaMenuLinkProps as SparMegaMenuLinkProps,
  MegaMenuOpenOn,
  MegaMenuProps as SparMegaMenuProps,
  MegaMenuTabProps as SparMegaMenuTabProps,
  PolymorphicProps,
  TabsContentProps as SparTabsContentProps,
  TabsProps as SparTabsProps,
} from '@turkish-technology/spar';

import type { ClassNamesMap, SlotPropsMap } from '../../core';

/**
 * Density scale of the top-level triggers and links and of the category tabs
 * (`small` 32px, `base` 36px, `large` 40px tabs).
 */
export type MegaMenuSize = 'small' | 'base' | 'large';

/**
 * Background treatment of a `MegaMenu.Sidebar` and a `MegaMenu.GroupTitle`
 * (Figma _megamenu-tabs-segment_ / _megamenu-headers_ types).
 */
export type MegaMenuSurfaceVariant = 'basic' | 'divided' | 'light' | 'dark' | 'primary';

/**
 * Where a `MegaMenu.Media` sits in its panel row: before or after the body,
 * or as a full-width band above or below it.
 */
export type MegaMenuMediaPlacement = 'start' | 'end' | 'top' | 'bottom';

/**
 * Number of link columns in a `MegaMenu.Grid` (Figma _megamenu-x-segment_).
 */
export type MegaMenuGridColumns = 1 | 2 | 3;

export type { MegaMenuOpenOn };

export type MegaMenuSlot = 'root';
export type MegaMenuListSlot = 'root';
export type MegaMenuItemSlot = 'root';
export type MegaMenuTriggerSlot = 'root' | 'content' | 'label' | 'indicator';
export type MegaMenuContentSlot = 'root';
export type MegaMenuLinkSlot = 'root' | 'content' | 'body';
export type MegaMenuSidebarSlot = 'root';
export type MegaMenuTabsSlot = 'root';
export type MegaMenuTabListSlot = 'root';
export type MegaMenuTabSlot = 'root' | 'content' | 'label' | 'indicator';
export type MegaMenuTabPanelSlot = 'root';
export type MegaMenuMediaSlot = 'root';
export type MegaMenuBodySlot = 'root';
export type MegaMenuTitleSlot = 'root';
export type MegaMenuDescriptionSlot = 'root';
export type MegaMenuGridSlot = 'root';
export type MegaMenuGroupSlot = 'root';
export type MegaMenuGroupTitleSlot = 'root';
export type MegaMenuCardSlot = 'root' | 'image' | 'body';

interface MegaMenuStylingProps<TSlot extends string> {
  /** Per-slot class name overrides. */
  classNames?: ClassNamesMap<TSlot>;
  /** Per-slot HTML attribute overrides. */
  slotProps?: SlotPropsMap<TSlot>;
}

export interface MegaMenuOwnProps {
  /** Per-slot class name overrides. */
  classNames?: ClassNamesMap<MegaMenuSlot>;
  /** Per-slot HTML attribute overrides. */
  slotProps?: SlotPropsMap<MegaMenuSlot>;
  /**
   * Density scale. Emitted as `data-size` on the root; the recipe sizes the
   * triggers and category tabs from there.
   * @defaultValue 'base'
   */
  size?: MegaMenuSize;
}

export type MegaMenuProps<T extends ElementType = 'div'> = PolymorphicProps<
  'div',
  T,
  MegaMenuOwnProps &
    // Spar MegaMenu state and interaction surface: the open item, how panels
    // open (hover / click, delays), list orientation and the menu-wide
    // disable. Nothing on Spar's root is excluded besides the element's own
    // props, which pass through as native attributes.
    Pick<SparMegaMenuProps, 'id' | 'value' | 'defaultValue' | 'onValueChange' | 'openOn' | 'openDelay' | 'closeDelay' | 'orientation' | 'disabled'>
>;

export type MegaMenuListOwnProps = MegaMenuStylingProps<MegaMenuListSlot>;
export type MegaMenuListProps<T extends ElementType = 'ul'> = PolymorphicProps<'ul', T, MegaMenuListOwnProps>;

export type MegaMenuItemOwnProps = MegaMenuStylingProps<MegaMenuItemSlot>;
export type MegaMenuItemProps<T extends ElementType = 'li'> = PolymorphicProps<
  'li',
  T,
  MegaMenuItemOwnProps &
    // Spar MegaMenuItem surface: the item's value (what `onValueChange`
    // reports) and its disable. Spar owns the item's `data-state`.
    Pick<SparMegaMenuItemProps, 'value' | 'disabled'>
>;

export interface MegaMenuTriggerOwnProps {
  /** Per-slot class name overrides. */
  classNames?: ClassNamesMap<MegaMenuTriggerSlot>;
  /** Per-slot HTML attribute overrides. */
  slotProps?: SlotPropsMap<MegaMenuTriggerSlot>;
  /** Content rendered before the label, typically an icon. Wrapped in the `content` slot. */
  startContent?: ReactNode;
  /** The trigger's label. The chevron after it is the trigger's own. */
  children?: ReactNode;
}

// No Spar props are picked: the trigger's ARIA, toggling and keys are Spar's
// and take no input. Spar's render-prop children are not exposed because the
// wrapper always renders the label and chevron around them.
export type MegaMenuTriggerProps<T extends ElementType = 'button'> = PolymorphicProps<'button', T, MegaMenuTriggerOwnProps>;

export type MegaMenuContentOwnProps = MegaMenuStylingProps<MegaMenuContentSlot>;
export type MegaMenuContentProps<T extends ElementType = 'div'> = PolymorphicProps<
  'div',
  T,
  MegaMenuContentOwnProps &
    // Spar MegaMenuContent surface: keeping the closed panel mounted. Ids,
    // `hidden` and `data-state` are Spar-owned.
    Pick<SparMegaMenuContentProps, 'forceMount'>
>;

export interface MegaMenuLinkOwnProps {
  /** Per-slot class name overrides. */
  classNames?: ClassNamesMap<MegaMenuLinkSlot>;
  /** Per-slot HTML attribute overrides. */
  slotProps?: SlotPropsMap<MegaMenuLinkSlot>;
  /**
   * Content rendered before the text, typically an icon, which the recipe
   * frames in a small bordered tile (Figma _Sign_). Wrapped in the `content`
   * slot and hidden from assistive technology.
   */
  startContent?: ReactNode;
  /**
   * Content rendered after the text, e.g. a `Badge`. Wrapped in the `content`
   * slot.
   */
  endContent?: ReactNode;
}

export type MegaMenuLinkProps<T extends ElementType = 'a'> = PolymorphicProps<
  'a',
  T,
  MegaMenuLinkOwnProps &
    // Spar MegaMenuLink surface: current-page and disabled flags. The anchor's
    // own props (`href`, `onClick`, …) pass through; Spar closes the panel
    // (and a surrounding Header's menu) after the consumer `onClick`.
    Pick<SparMegaMenuLinkProps, 'active' | 'disabled'>
>;

export interface MegaMenuSidebarOwnProps {
  /** Per-slot class name overrides. */
  classNames?: ClassNamesMap<MegaMenuSidebarSlot>;
  /** Per-slot HTML attribute overrides. */
  slotProps?: SlotPropsMap<MegaMenuSidebarSlot>;
  /**
   * Background treatment. Emitted as `data-variant`.
   * @defaultValue 'basic'
   */
  variant?: MegaMenuSurfaceVariant;
}

export type MegaMenuSidebarProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T, MegaMenuSidebarOwnProps>;

export type MegaMenuTabsOwnProps = MegaMenuStylingProps<MegaMenuTabsSlot>;
export type MegaMenuTabsProps<T extends ElementType = 'div'> = PolymorphicProps<
  'div',
  T,
  MegaMenuTabsOwnProps &
    // Spar Tabs state surface for the panel's category switcher: the selected
    // category and the id. `orientation` is fixed to vertical and
    // `activationMode` to automatic (the categories are a side list that
    // follows focus and hover), so neither is picked.
    Pick<SparTabsProps, 'id' | 'value' | 'defaultValue' | 'onValueChange'>
>;

export interface MegaMenuTabListOwnProps {
  /** Per-slot class name overrides. */
  'classNames'?: ClassNamesMap<MegaMenuTabListSlot>;
  /** Per-slot HTML attribute overrides. */
  'slotProps'?: SlotPropsMap<MegaMenuTabListSlot>;
  /**
   * Accessible name of the category list.
   * @defaultValue 'Categories'
   */
  'aria-label'?: string;
}

export type MegaMenuTabListProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T, MegaMenuTabListOwnProps>;

export interface MegaMenuTabOwnProps {
  /** Per-slot class name overrides. */
  classNames?: ClassNamesMap<MegaMenuTabSlot>;
  /** Per-slot HTML attribute overrides. */
  slotProps?: SlotPropsMap<MegaMenuTabSlot>;
  /** Content rendered before the label, typically an icon. Wrapped in the `content` slot. */
  startContent?: ReactNode;
  /** The tab's label. The chevron after it (shown while selected) is the tab's own. */
  children?: ReactNode;
}

export type MegaMenuTabProps<T extends ElementType = 'button'> = PolymorphicProps<
  'button',
  T,
  MegaMenuTabOwnProps &
    // Spar MegaMenuTab (a hover-selecting TabsTrigger) surface: the category
    // value and its disable. Render-prop children are not picked because the
    // wrapper renders the label and chevron around them.
    Pick<SparMegaMenuTabProps<'button'>, 'value' | 'disabled'>
>;

export type MegaMenuTabPanelOwnProps = MegaMenuStylingProps<MegaMenuTabPanelSlot>;
export type MegaMenuTabPanelProps<T extends ElementType = 'div'> = PolymorphicProps<
  'div',
  T,
  MegaMenuTabPanelOwnProps &
    // Spar TabsContent surface: the category it belongs to and keeping it
    // mounted while another category is selected.
    Pick<SparTabsContentProps, 'value' | 'forceMount'>
>;

export interface MegaMenuMediaOwnProps {
  /** Per-slot class name overrides. */
  classNames?: ClassNamesMap<MegaMenuMediaSlot>;
  /** Per-slot HTML attribute overrides. */
  slotProps?: SlotPropsMap<MegaMenuMediaSlot>;
  /**
   * Position in the panel row. Emitted as `data-placement`.
   * @defaultValue 'start'
   */
  placement?: MegaMenuMediaPlacement;
}

export type MegaMenuMediaProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T, MegaMenuMediaOwnProps>;

export type MegaMenuBodyOwnProps = MegaMenuStylingProps<MegaMenuBodySlot>;
export type MegaMenuBodyProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T, MegaMenuBodyOwnProps>;

export type MegaMenuTitleOwnProps = MegaMenuStylingProps<MegaMenuTitleSlot>;
export type MegaMenuTitleProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T, MegaMenuTitleOwnProps>;

export type MegaMenuDescriptionOwnProps = MegaMenuStylingProps<MegaMenuDescriptionSlot>;
export type MegaMenuDescriptionProps<T extends ElementType = 'span'> = PolymorphicProps<'span', T, MegaMenuDescriptionOwnProps>;

export interface MegaMenuGridOwnProps {
  /** Per-slot class name overrides. */
  classNames?: ClassNamesMap<MegaMenuGridSlot>;
  /** Per-slot HTML attribute overrides. */
  slotProps?: SlotPropsMap<MegaMenuGridSlot>;
  /**
   * Number of columns. Emitted as `data-columns`; narrow panels drop to one.
   * @defaultValue 2
   */
  columns?: MegaMenuGridColumns;
}

export type MegaMenuGridProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T, MegaMenuGridOwnProps>;

export type MegaMenuGroupOwnProps = MegaMenuStylingProps<MegaMenuGroupSlot>;
export type MegaMenuGroupProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T, MegaMenuGroupOwnProps>;

export interface MegaMenuGroupTitleOwnProps {
  /** Per-slot class name overrides. */
  classNames?: ClassNamesMap<MegaMenuGroupTitleSlot>;
  /** Per-slot HTML attribute overrides. */
  slotProps?: SlotPropsMap<MegaMenuGroupTitleSlot>;
  /**
   * Background treatment. Emitted as `data-variant`.
   * @defaultValue 'basic'
   */
  variant?: MegaMenuSurfaceVariant;
}

export type MegaMenuGroupTitleProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T, MegaMenuGroupTitleOwnProps>;

export interface MegaMenuCardOwnProps {
  /** Per-slot class name overrides. */
  classNames?: ClassNamesMap<MegaMenuCardSlot>;
  /** Per-slot HTML attribute overrides. */
  slotProps?: SlotPropsMap<MegaMenuCardSlot>;
  /**
   * Background image of the card, usually an `<img alt="">`. Wrapped in the
   * `image` slot, which covers the card behind a dark scrim so the text stays
   * readable.
   */
  image?: ReactNode;
}

export type MegaMenuCardProps<T extends ElementType = 'a'> = PolymorphicProps<'a', T, MegaMenuCardOwnProps>;

declare module '../../core/theme' {
  interface ComponentThemeRegistry {
    MegaMenu: import('../../core').ComponentThemeConfig<MegaMenuProps>;
    MegaMenuList: import('../../core').ComponentThemeConfig<MegaMenuListProps>;
    MegaMenuItem: import('../../core').ComponentThemeConfig<MegaMenuItemProps>;
    MegaMenuTrigger: import('../../core').ComponentThemeConfig<MegaMenuTriggerProps, MegaMenuTriggerSlot>;
    MegaMenuContent: import('../../core').ComponentThemeConfig<MegaMenuContentProps>;
    MegaMenuLink: import('../../core').ComponentThemeConfig<MegaMenuLinkProps, MegaMenuLinkSlot>;
    MegaMenuSidebar: import('../../core').ComponentThemeConfig<MegaMenuSidebarProps>;
    MegaMenuTabs: import('../../core').ComponentThemeConfig<MegaMenuTabsProps>;
    MegaMenuTabList: import('../../core').ComponentThemeConfig<MegaMenuTabListProps>;
    MegaMenuTab: import('../../core').ComponentThemeConfig<MegaMenuTabProps, MegaMenuTabSlot>;
    MegaMenuTabPanel: import('../../core').ComponentThemeConfig<MegaMenuTabPanelProps>;
    MegaMenuMedia: import('../../core').ComponentThemeConfig<MegaMenuMediaProps>;
    MegaMenuBody: import('../../core').ComponentThemeConfig<MegaMenuBodyProps>;
    MegaMenuTitle: import('../../core').ComponentThemeConfig<MegaMenuTitleProps>;
    MegaMenuDescription: import('../../core').ComponentThemeConfig<MegaMenuDescriptionProps>;
    MegaMenuGrid: import('../../core').ComponentThemeConfig<MegaMenuGridProps>;
    MegaMenuGroup: import('../../core').ComponentThemeConfig<MegaMenuGroupProps>;
    MegaMenuGroupTitle: import('../../core').ComponentThemeConfig<MegaMenuGroupTitleProps>;
    MegaMenuCard: import('../../core').ComponentThemeConfig<MegaMenuCardProps, MegaMenuCardSlot>;
  }
}
