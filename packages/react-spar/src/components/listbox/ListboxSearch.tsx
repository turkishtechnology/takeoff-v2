import type { ChangeEvent, ElementType } from 'react';
import { SearchIconOutlinedRounded } from '@takeoff-icons/react/search';

import { buildSlotAttrs, composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { ListboxSearchBase } from './base';
import { useListboxOwnContext } from './context';
import { DEFAULT_SEARCH_TYPE } from './defaults';
import type { ListboxSearchProps } from './types';

/**
 * Search band above the list: a `role="search"` row holding a search field.
 * It does not filter — render only the `Listbox.Item`s that match `value`, and
 * a `Listbox.Empty` instead of `Listbox.Content` when none do.
 */
export const ListboxSearch = <T extends ElementType = 'div'>(props: ListboxSearchProps<T>) => {
  const theme = useComponentTheme('ListboxSearch');
  const { labels } = useListboxOwnContext('Listbox.Search');
  const { rootAttrs, rest } = composeRootAttrs(ListboxSearchBase, props as ListboxSearchProps<'div'>, theme, {
    stateAttrs: ({ type = DEFAULT_SEARCH_TYPE }) => ({ 'data-type': type }),
  });
  const { as, 'type': _type, value, defaultValue, onValueChange, disabled, placeholder, 'aria-label': ariaLabel, ref, ...native } = rest;
  const Component = as ?? 'div';

  const layers = {
    themeSlotProps: theme?.slotProps,
    themeClassNames: theme?.classNames,
    instanceSlotProps: props.slotProps,
    instanceClassNames: props.classNames,
  };

  return (
    <Component role="search" {...native} ref={ref} {...rootAttrs}>
      <input
        {...buildSlotAttrs(ListboxSearchBase.getSlotProps('input'), 'input', layers)}
        type="search"
        value={value}
        defaultValue={defaultValue}
        disabled={disabled}
        placeholder={placeholder ?? labels.search}
        aria-label={ariaLabel?.trim() ? ariaLabel : labels.search}
        onChange={(event: ChangeEvent<HTMLInputElement>) => onValueChange?.(event.target.value)}
      />
      <span {...buildSlotAttrs(ListboxSearchBase.getSlotProps('icon'), 'icon', layers)} aria-hidden="true">
        <SearchIconOutlinedRounded />
      </span>
    </Component>
  );
};

ListboxSearch.displayName = 'Listbox.Search';
