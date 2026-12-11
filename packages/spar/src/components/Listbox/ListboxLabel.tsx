import type { ElementType } from 'react';
import { useListboxContext } from './hooks';
import { useIsomorphicLayoutEffect } from '@/hooks/useIsomorphicLayoutEffect';
import type { ListboxLabelProps } from './types';

/**
 * Visible heading that names the listbox (`aria-labelledby` on
 * `ListboxContent`). A surrounding `Field` label, or an `aria-label` /
 * `aria-labelledby` on `ListboxContent`, takes precedence.
 */
export const ListboxLabel = <T extends ElementType = 'div'>({ as, children, ...props }: ListboxLabelProps<T>) => {
  const Component = as || 'div';
  const { labelId, setHasLabel } = useListboxContext();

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

ListboxLabel.displayName = 'ListboxLabel';
