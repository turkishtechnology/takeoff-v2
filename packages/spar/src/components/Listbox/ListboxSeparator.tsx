import type { ElementType } from 'react';
import type { ListboxSeparatorProps } from './types';

/**
 * Divider between options or groups. Presentational and `aria-hidden` by
 * default: a listbox may only own options and groups, so `role="separator"`
 * would fail `aria-required-children`.
 */
export const ListboxSeparator = <T extends ElementType = 'div'>({ as, children, ...props }: ListboxSeparatorProps<T>) => {
  const Component = as || 'div';
  return (
    <Component role="presentation" aria-hidden {...props}>
      {children}
    </Component>
  );
};

ListboxSeparator.displayName = 'ListboxSeparator';
