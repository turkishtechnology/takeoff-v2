import { useEffect, useLayoutEffect, type ElementType } from 'react';
import { useSidebarGroupContext } from './hooks';
import type { SidebarGroupLabelProps } from './types';

// Register before paint on the client so the group is named on first render;
// `useLayoutEffect` warns on the server, where there is nothing to register.
const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/**
 * Visible heading of a `SidebarGroup`; the group is labelled by it.
 */
export const SidebarGroupLabel = <T extends ElementType = 'div'>({ as, children, ...props }: SidebarGroupLabelProps<T>) => {
  const Component = as || 'div';
  const { labelId, setHasLabel } = useSidebarGroupContext();

  useIsomorphicLayoutEffect(() => {
    setHasLabel(true);
    return () => setHasLabel(false);
  }, [setHasLabel]);

  return (
    <Component id={labelId} {...props}>
      {children}
    </Component>
  );
};

SidebarGroupLabel.displayName = 'SidebarGroupLabel';
