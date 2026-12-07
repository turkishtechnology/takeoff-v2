import type { ListboxBandType, ListboxItemVariant, ListboxLabels, ListboxSize } from './types';

export const DEFAULT_SIZE: ListboxSize = 'base';
export const DEFAULT_HEADER_TYPE: ListboxBandType = 'divided';
export const DEFAULT_SEARCH_TYPE: ListboxBandType = 'basic';
export const DEFAULT_ITEM_VARIANT: ListboxItemVariant = 'neutral';

// Every user-facing string Listbox renders, visible or for assistive technology.
export const DEFAULT_LABELS: ListboxLabels = {
  search: 'Search',
};
