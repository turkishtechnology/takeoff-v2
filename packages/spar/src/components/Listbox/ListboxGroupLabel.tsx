import type { ElementType } from 'react';
import { useListboxGroupContext } from './hooks';
import { useIsomorphicLayoutEffect } from '@/hooks/useIsomorphicLayoutEffect';
import type { ListboxGroupLabelProps } from './types';

/**
 * Visible heading of a `ListboxGroup`; the group is labelled by it.
 */
export const ListboxGroupLabel = <T extends ElementType = 'div'>({ as, children, ...props }: ListboxGroupLabelProps<T>) => {
  const Component = as || 'div';
  const { labelId, setHasLabel } = useListboxGroupContext();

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

ListboxGroupLabel.displayName = 'ListboxGroupLabel';
