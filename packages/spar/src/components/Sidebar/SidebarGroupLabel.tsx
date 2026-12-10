import type { ElementType } from 'react';
import { useSidebarGroupContext } from './hooks';
import { useIsomorphicLayoutEffect } from '@/hooks/useIsomorphicLayoutEffect';
import type { SidebarGroupLabelProps } from './types';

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
