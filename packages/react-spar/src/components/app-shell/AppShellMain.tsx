import { useLayoutEffect, type ElementType } from 'react';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { AppShellMainBase } from './base';
import { useAppShellContext } from './context';
import type { AppShellMainProps } from './types';

export const AppShellMain = <T extends ElementType = 'main'>(props: AppShellMainProps<T>) => {
  const theme = useComponentTheme('AppShellMain');
  const { defaultMainId, setMainId } = useAppShellContext('AppShell.Main');

  const { rootAttrs, rest } = composeRootAttrs(AppShellMainBase, props as AppShellMainProps<'main'>, theme);
  const { as, id, children, ref, ...domProps } = rest;
  const Component = (as ?? 'main') as ElementType;
  const mainId = id ?? defaultMainId;

  // The skip link points at this id; without a main there is no skip link.
  useLayoutEffect(() => {
    setMainId(mainId);
    return () => setMainId(undefined);
  }, [mainId, setMainId]);

  return (
    // `tabIndex={-1}` lets the skip link move focus here, not only scroll.
    <Component tabIndex={-1} {...domProps} id={mainId} ref={ref} {...rootAttrs}>
      {children}
    </Component>
  );
};

AppShellMain.displayName = 'AppShell.Main';
