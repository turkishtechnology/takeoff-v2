import { useId, useMemo, useState, type ElementType } from 'react';
import { ListboxGroupContext, useListboxContext } from './hooks';
import type { ListboxGroupContextValue, ListboxGroupProps } from './types';

/**
 * A `role="group"` of options. Named by its `ListboxGroupLabel` when one is
 * rendered; otherwise pass `aria-label` if the group needs a name.
 */
export const ListboxGroup = <T extends ElementType = 'div'>({ as, children, ...props }: ListboxGroupProps<T>) => {
  const Component = as || 'div';
  useListboxContext();
  const labelId = `${useId()}-label`;
  const [hasLabel, setHasLabel] = useState(false);
  const contextValue = useMemo<ListboxGroupContextValue>(() => ({ labelId, setHasLabel }), [labelId]);

  return (
    <ListboxGroupContext.Provider value={contextValue}>
      <Component role="group" aria-labelledby={hasLabel ? labelId : undefined} {...props}>
        {children}
      </Component>
    </ListboxGroupContext.Provider>
  );
};

ListboxGroup.displayName = 'ListboxGroup';
