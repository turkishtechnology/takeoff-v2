import { createComponentBase } from '../../core';

import type {
  SidebarContentProps,
  SidebarFooterProps,
  SidebarGroupLabelProps,
  SidebarGroupProps,
  SidebarHeaderProps,
  SidebarItemProps,
  SidebarProps,
  SidebarSearchProps,
  SidebarSubmenuContentProps,
  SidebarSubmenuProps,
  SidebarSubmenuTriggerProps,
  SidebarTriggerProps,
} from './types';

// @archetype inherited — wraps SparSidebar (collapsed state, nav landmark,
// arrow-key movement). Root emits data-size; Spar emits data-state /
// data-collapsed.
export const SidebarBase = createComponentBase<SidebarProps, 'root'>({
  name: 'Sidebar',
  slots: ['root'] as const,
  classes: { root: 'tk-sidebar' },
});

// @archetype react-enhancement — top band (logo / user + trigger); no Spar
// part. Emits data-type.
export const SidebarHeaderBase = createComponentBase<SidebarHeaderProps, 'root'>({
  name: 'SidebarHeader',
  slots: ['root'] as const,
  classes: { root: 'tk-sidebar-header' },
});

// @archetype inherited — wraps SparSidebarTrigger, rendered as a small
// outlined Takeoff Button (Carousel trigger precedent).
export const SidebarTriggerBase = createComponentBase<SidebarTriggerProps, 'root'>({
  name: 'SidebarTrigger',
  slots: ['root'] as const,
  classes: { root: 'tk-sidebar-trigger' },
});

// @archetype react-enhancement — `role="search"` row under the header, hidden
// while collapsed; no Spar part.
export const SidebarSearchBase = createComponentBase<SidebarSearchProps, 'root'>({
  name: 'SidebarSearch',
  slots: ['root'] as const,
  classes: { root: 'tk-sidebar-search' },
});

// @archetype react-enhancement — scrolling body holding the groups; no Spar
// part.
export const SidebarContentBase = createComponentBase<SidebarContentProps, 'root'>({
  name: 'SidebarContent',
  slots: ['root'] as const,
  classes: { root: 'tk-sidebar-content' },
});

// @archetype inherited — wraps SparSidebarGroup (role="group", labelled by
// its label).
export const SidebarGroupBase = createComponentBase<SidebarGroupProps, 'root'>({
  name: 'SidebarGroup',
  slots: ['root'] as const,
  classes: { root: 'tk-sidebar-group' },
});

// @archetype inherited — wraps SparSidebarGroupLabel.
export const SidebarGroupLabelBase = createComponentBase<SidebarGroupLabelProps, 'root'>({
  name: 'SidebarGroupLabel',
  slots: ['root'] as const,
  classes: { root: 'tk-sidebar-group-label' },
});

// @archetype inherited — wraps SparSidebarItem (aria-current, disabled,
// arrow-key target). `startContent` / `label` / `endContent` are decorative
// react-enhancement slots.
export const SidebarItemBase = createComponentBase<SidebarItemProps, 'root' | 'startContent' | 'label' | 'endContent'>({
  name: 'SidebarItem',
  slots: ['root', 'startContent', 'label', 'endContent'] as const,
  classes: {
    root: 'tk-sidebar-item',
    startContent: 'tk-sidebar-item-start-content',
    label: 'tk-sidebar-item-label',
    endContent: 'tk-sidebar-item-end-content',
  },
});

// @archetype inherited — wraps SparSidebarSubmenu (Collapsible open state).
export const SidebarSubmenuBase = createComponentBase<SidebarSubmenuProps, 'root'>({
  name: 'SidebarSubmenu',
  slots: ['root'] as const,
  classes: { root: 'tk-sidebar-submenu' },
});

// @archetype inherited — wraps SparSidebarSubmenuTrigger (aria-expanded,
// expands a collapsed sidebar). `indicator` is the decorative chevron.
export const SidebarSubmenuTriggerBase = createComponentBase<SidebarSubmenuTriggerProps, 'root' | 'startContent' | 'label' | 'indicator'>({
  name: 'SidebarSubmenuTrigger',
  slots: ['root', 'startContent', 'label', 'indicator'] as const,
  classes: {
    root: 'tk-sidebar-submenu-trigger',
    startContent: 'tk-sidebar-submenu-trigger-start-content',
    label: 'tk-sidebar-submenu-trigger-label',
    indicator: 'tk-sidebar-submenu-trigger-indicator',
  },
});

// @archetype inherited — wraps SparSidebarSubmenuContent.
export const SidebarSubmenuContentBase = createComponentBase<SidebarSubmenuContentProps, 'root'>({
  name: 'SidebarSubmenuContent',
  slots: ['root'] as const,
  classes: { root: 'tk-sidebar-submenu-content' },
});

// @archetype react-enhancement — bottom band (support card, user); no Spar
// part. Emits data-type.
export const SidebarFooterBase = createComponentBase<SidebarFooterProps, 'root'>({
  name: 'SidebarFooter',
  slots: ['root'] as const,
  classes: { root: 'tk-sidebar-footer' },
});
