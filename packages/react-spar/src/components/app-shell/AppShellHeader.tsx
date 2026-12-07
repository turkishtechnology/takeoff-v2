import { useCallback, useEffect, useState, type ElementType } from 'react';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { AppShellHeaderBase } from './base';
import { useAppShellContext } from './context';
import type { AppShellHeaderProps } from './types';

export const AppShellHeader = <T extends ElementType = 'div'>(props: AppShellHeaderProps<T>) => {
  const theme = useComponentTheme('AppShellHeader');
  const { setHeaderHeight } = useAppShellContext('AppShell.Header');

  const { rootAttrs, rest } = composeRootAttrs(AppShellHeaderBase, props as AppShellHeaderProps<'div'>, theme);
  const { as, children, ref, ...domProps } = rest;
  const Component = (as ?? 'div') as ElementType;

  const [node, setNode] = useState<HTMLElement | null>(null);
  const mergedRef = useCallback(
    (element: HTMLDivElement | null) => {
      setNode(element);
      if (typeof ref === 'function') ref(element);
      else if (ref) ref.current = element;
    },
    [ref],
  );

  // Layout measurement: the header's height (top bar, main bar, sub bar,
  // wrapping) is only known after layout, and the sidebar sticks under it.
  useEffect(() => {
    if (!node || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => setHeaderHeight(node.offsetHeight));
    observer.observe(node);
    return () => {
      observer.disconnect();
      setHeaderHeight(undefined);
    };
  }, [node, setHeaderHeight]);

  return (
    <Component {...domProps} ref={mergedRef} {...rootAttrs}>
      {children}
    </Component>
  );
};

AppShellHeader.displayName = 'AppShell.Header';
