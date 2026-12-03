import { useId, useMemo, useState, type ElementType } from 'react';
import { SidebarGroupContext } from './hooks';
import type { SidebarGroupContextValue, SidebarGroupProps } from './types';

/**
 * A `role="group"` of sidebar items. Named by its `SidebarGroupLabel` when one
 * is rendered; otherwise pass `aria-label` if the group needs a name.
 */
export const SidebarGroup = <T extends ElementType = 'div'>({ as, children, ...props }: SidebarGroupProps<T>) => {
  const Component = as || 'div';
  const labelId = `${useId()}-label`;
  const [hasLabel, setHasLabel] = useState(false);
  const contextValue = useMemo<SidebarGroupContextValue>(() => ({ labelId, setHasLabel }), [labelId]);

  return (
    <SidebarGroupContext.Provider value={contextValue}>
      <Component role="group" aria-labelledby={hasLabel ? labelId : undefined} {...props}>
        {children}
      </Component>
    </SidebarGroupContext.Provider>
  );
};

SidebarGroup.displayName = 'SidebarGroup';
