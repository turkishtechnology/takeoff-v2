import { createComponentBase } from '../../core';

import type {
  HeaderActionProps,
  HeaderActionsProps,
  HeaderBarProps,
  HeaderBrandProps,
  HeaderMenuToggleProps,
  HeaderNavLinkProps,
  HeaderNavProps,
  HeaderProps,
  HeaderSubBarProps,
  HeaderTopBarProps,
} from './types';

// @archetype inherited — wraps SparHeader (the `<header>` landmark and the
// navigation-menu state); the takeoff layer owns `tk-header` and the
// `size` / `type` / `sticky` hooks.
export const HeaderBase = createComponentBase<HeaderProps, 'root'>({
  name: 'Header',
  slots: ['root'] as const,
  classes: { root: 'tk-header' },
});

// @archetype react-enhancement — layout row with no Spar counterpart: the main bar.
export const HeaderBarBase = createComponentBase<HeaderBarProps, 'root'>({
  name: 'HeaderBar',
  slots: ['root'] as const,
  classes: { root: 'tk-header-bar' },
});

// @archetype react-enhancement — layout row with no Spar counterpart: the dark
// utility row above the main bar.
export const HeaderTopBarBase = createComponentBase<HeaderTopBarProps, 'root'>({
  name: 'HeaderTopBar',
  slots: ['root'] as const,
  classes: { root: 'tk-header-top-bar' },
});

// @archetype react-enhancement — layout row with no Spar counterpart: the
// secondary row under the main bar.
export const HeaderSubBarBase = createComponentBase<HeaderSubBarProps, 'root'>({
  name: 'HeaderSubBar',
  slots: ['root'] as const,
  classes: { root: 'tk-header-sub-bar' },
});

// @archetype react-enhancement — brand / logo container, no Spar counterpart.
export const HeaderBrandBase = createComponentBase<HeaderBrandProps, 'root'>({
  name: 'HeaderBrand',
  slots: ['root'] as const,
  classes: { root: 'tk-header-brand' },
});

// @archetype inherited — wraps SparHeaderNav (landmark, menu id, data-state).
export const HeaderNavBase = createComponentBase<HeaderNavProps, 'root'>({
  name: 'HeaderNav',
  slots: ['root'] as const,
  classes: { root: 'tk-header-nav' },
});

// @archetype inherited — wraps SparHeaderNavLink (aria-current, closes the
// menu). `content` and `label` are react-enhancement inner slots.
export const HeaderNavLinkBase = createComponentBase<HeaderNavLinkProps, 'root' | 'content' | 'label'>({
  name: 'HeaderNavLink',
  slots: ['root', 'content', 'label'] as const,
  classes: { root: 'tk-header-nav-link', content: 'tk-header-nav-link-content', label: 'tk-header-nav-link-label' },
});

// @archetype react-enhancement — end-aligned action group, no Spar counterpart.
export const HeaderActionsBase = createComponentBase<HeaderActionsProps, 'root'>({
  name: 'HeaderActions',
  slots: ['root'] as const,
  classes: { root: 'tk-header-actions' },
});

// @archetype react-enhancement — icon button over the SparButton leaf (as
// Button); `indicator` is its decorative status dot.
export const HeaderActionBase = createComponentBase<HeaderActionProps, 'root' | 'indicator'>({
  name: 'HeaderAction',
  slots: ['root', 'indicator'] as const,
  classes: { root: 'tk-header-action', indicator: 'tk-header-action-indicator' },
});

// @archetype inherited — wraps SparHeaderMenuToggle (aria-expanded /
// aria-controls, toggling, Escape focus return).
export const HeaderMenuToggleBase = createComponentBase<HeaderMenuToggleProps, 'root'>({
  name: 'HeaderMenuToggle',
  slots: ['root'] as const,
  classes: { root: 'tk-header-menu-toggle' },
});
