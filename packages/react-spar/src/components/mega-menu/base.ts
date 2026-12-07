import { createComponentBase } from '../../core';

import type {
  MegaMenuBodyProps,
  MegaMenuCardProps,
  MegaMenuContentProps,
  MegaMenuDescriptionProps,
  MegaMenuGridProps,
  MegaMenuGroupProps,
  MegaMenuGroupTitleProps,
  MegaMenuItemProps,
  MegaMenuLinkProps,
  MegaMenuListProps,
  MegaMenuMediaProps,
  MegaMenuProps,
  MegaMenuSidebarProps,
  MegaMenuTabListProps,
  MegaMenuTabPanelProps,
  MegaMenuTabProps,
  MegaMenuTabsProps,
  MegaMenuTitleProps,
  MegaMenuTriggerProps,
} from './types';

// @archetype inherited — wraps SparMegaMenu (open item, hover intent, Escape / outside / focus-out close); the takeoff layer owns `tk-mega-menu` and `data-size`.
export const MegaMenuBase = createComponentBase<MegaMenuProps, 'root'>({
  name: 'MegaMenu',
  slots: ['root'] as const,
  classes: { root: 'tk-mega-menu' },
});

// @archetype inherited — wraps SparMegaMenuList (arrow-key movement between the top-level controls).
export const MegaMenuListBase = createComponentBase<MegaMenuListProps, 'root'>({
  name: 'MegaMenuList',
  slots: ['root'] as const,
  classes: { root: 'tk-mega-menu-list' },
});

// @archetype inherited — wraps SparMegaMenuItem (item value, disabled, data-state).
export const MegaMenuItemBase = createComponentBase<MegaMenuItemProps, 'root'>({
  name: 'MegaMenuItem',
  slots: ['root'] as const,
  classes: { root: 'tk-mega-menu-item' },
});

// @archetype inherited — wraps SparMegaMenuTrigger (aria-expanded /
// aria-controls, toggling, hover open, ArrowDown into the panel). `content`,
// `label` and the chevron `indicator` are react-enhancement inner slots.
export const MegaMenuTriggerBase = createComponentBase<MegaMenuTriggerProps, 'root' | 'content' | 'label' | 'indicator'>({
  name: 'MegaMenuTrigger',
  slots: ['root', 'content', 'label', 'indicator'] as const,
  classes: { root: 'tk-mega-menu-trigger', content: 'tk-mega-menu-trigger-content', label: 'tk-mega-menu-trigger-label', indicator: 'tk-mega-menu-trigger-indicator' },
});

// @archetype inherited — wraps SparMegaMenuContent (ids, mount while open, focus on keyboard open).
export const MegaMenuContentBase = createComponentBase<MegaMenuContentProps, 'root'>({
  name: 'MegaMenuContent',
  slots: ['root'] as const,
  classes: { root: 'tk-mega-menu-content' },
});

// @archetype inherited — wraps SparMegaMenuLink (aria-current, disabled, closes
// the panel and a Header menu). `content` (icon tile / end content) and `body`
// (text column) are react-enhancement inner slots.
export const MegaMenuLinkBase = createComponentBase<MegaMenuLinkProps, 'root' | 'content' | 'body'>({
  name: 'MegaMenuLink',
  slots: ['root', 'content', 'body'] as const,
  classes: { root: 'tk-mega-menu-link', content: 'tk-mega-menu-link-content', body: 'tk-mega-menu-link-body' },
});

// @archetype react-enhancement — the panel's side column (Figma megamenu-tabs-segment), no Spar counterpart.
export const MegaMenuSidebarBase = createComponentBase<MegaMenuSidebarProps, 'root'>({
  name: 'MegaMenuSidebar',
  slots: ['root'] as const,
  classes: { root: 'tk-mega-menu-sidebar' },
});

// @archetype inherited — wraps SparTabs (vertical, automatic activation): the panel's category switcher.
export const MegaMenuTabsBase = createComponentBase<MegaMenuTabsProps, 'root'>({
  name: 'MegaMenuTabs',
  slots: ['root'] as const,
  classes: { root: 'tk-mega-menu-tabs' },
});

// @archetype inherited — wraps SparTabsList (tablist role, arrow keys).
export const MegaMenuTabListBase = createComponentBase<MegaMenuTabListProps, 'root'>({
  name: 'MegaMenuTabList',
  slots: ['root'] as const,
  classes: { root: 'tk-mega-menu-tab-list' },
});

// @archetype inherited — wraps SparMegaMenuTab (TabsTrigger that also selects
// on mouse hover). `content`, `label` and the chevron `indicator` are
// react-enhancement inner slots.
export const MegaMenuTabBase = createComponentBase<MegaMenuTabProps, 'root' | 'content' | 'label' | 'indicator'>({
  name: 'MegaMenuTab',
  slots: ['root', 'content', 'label', 'indicator'] as const,
  classes: { root: 'tk-mega-menu-tab', content: 'tk-mega-menu-tab-content', label: 'tk-mega-menu-tab-label', indicator: 'tk-mega-menu-tab-indicator' },
});

// @archetype inherited — wraps SparTabsContent (tabpanel role, mount while selected).
export const MegaMenuTabPanelBase = createComponentBase<MegaMenuTabPanelProps, 'root'>({
  name: 'MegaMenuTabPanel',
  slots: ['root'] as const,
  classes: { root: 'tk-mega-menu-tab-panel' },
});

// @archetype react-enhancement — image / card area of a panel, no Spar counterpart.
export const MegaMenuMediaBase = createComponentBase<MegaMenuMediaProps, 'root'>({
  name: 'MegaMenuMedia',
  slots: ['root'] as const,
  classes: { root: 'tk-mega-menu-media' },
});

// @archetype react-enhancement — main content column of a panel, no Spar counterpart.
export const MegaMenuBodyBase = createComponentBase<MegaMenuBodyProps, 'root'>({
  name: 'MegaMenuBody',
  slots: ['root'] as const,
  classes: { root: 'tk-mega-menu-body' },
});

// @archetype react-enhancement — panel, group or card heading text, no Spar counterpart.
export const MegaMenuTitleBase = createComponentBase<MegaMenuTitleProps, 'root'>({
  name: 'MegaMenuTitle',
  slots: ['root'] as const,
  classes: { root: 'tk-mega-menu-title' },
});

// @archetype react-enhancement — secondary text under a title or link label, no Spar counterpart.
export const MegaMenuDescriptionBase = createComponentBase<MegaMenuDescriptionProps, 'root'>({
  name: 'MegaMenuDescription',
  slots: ['root'] as const,
  classes: { root: 'tk-mega-menu-description' },
});

// @archetype react-enhancement — link columns (Figma megamenu-x-segment), no Spar counterpart.
export const MegaMenuGridBase = createComponentBase<MegaMenuGridProps, 'root'>({
  name: 'MegaMenuGrid',
  slots: ['root'] as const,
  classes: { root: 'tk-mega-menu-grid' },
});

// @archetype react-enhancement — one column of links (Figma megamenu-y-segment), no Spar counterpart.
export const MegaMenuGroupBase = createComponentBase<MegaMenuGroupProps, 'root'>({
  name: 'MegaMenuGroup',
  slots: ['root'] as const,
  classes: { root: 'tk-mega-menu-group' },
});

// @archetype react-enhancement — column / sidebar header (Figma megamenu-headers), no Spar counterpart.
export const MegaMenuGroupTitleBase = createComponentBase<MegaMenuGroupTitleProps, 'root'>({
  name: 'MegaMenuGroupTitle',
  slots: ['root'] as const,
  classes: { root: 'tk-mega-menu-group-title' },
});

// @archetype react-enhancement — promo card with a background image (Figma mega-menu-card), no Spar counterpart; `image` and `body` are its inner slots.
export const MegaMenuCardBase = createComponentBase<MegaMenuCardProps, 'root' | 'image' | 'body'>({
  name: 'MegaMenuCard',
  slots: ['root', 'image', 'body'] as const,
  classes: { root: 'tk-mega-menu-card', image: 'tk-mega-menu-card-image', body: 'tk-mega-menu-card-body' },
});
