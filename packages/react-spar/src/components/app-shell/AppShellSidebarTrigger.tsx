import type { ElementType } from 'react';
import { MenuHamburgerIconOutlinedRounded } from '@takeoff-icons/react/menu-hamburger';
import { DialogTrigger as SparDialogTrigger } from '@turkish-technology/spar';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { AppShellSidebarTriggerBase } from './base';
import { useAppShellContext } from './context';
import type { AppShellSidebarTriggerProps } from './types';

export const AppShellSidebarTrigger = <T extends ElementType = 'button'>(props: AppShellSidebarTriggerProps<T>) => {
  const theme = useComponentTheme('AppShellSidebarTrigger');
  const { labels } = useAppShellContext('AppShell.SidebarTrigger');

  const { rootAttrs, rest } = composeRootAttrs(AppShellSidebarTriggerBase, props as AppShellSidebarTriggerProps<'button'>, theme);
  const { 'aria-label': ariaLabel, children, ref, ...sparProps } = rest;

  return (
    // An empty label falls back to the default so the icon button keeps a name.
    <SparDialogTrigger {...sparProps} aria-label={ariaLabel || labels.openNavigation} ref={ref} {...rootAttrs}>
      {children ?? <MenuHamburgerIconOutlinedRounded aria-hidden="true" focusable="false" />}
    </SparDialogTrigger>
  );
};

AppShellSidebarTrigger.displayName = 'AppShell.SidebarTrigger';
