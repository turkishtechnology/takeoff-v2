import { createComponentBase } from '../../core';

import type {
  ListboxContentProps,
  ListboxEmptyProps,
  ListboxGroupLabelProps,
  ListboxGroupProps,
  ListboxHeaderProps,
  ListboxItemProps,
  ListboxProps,
  ListboxSearchProps,
  ListboxSeparatorProps,
  ListboxSubheadingProps,
  ListboxTitleProps,
} from './types';

// @archetype inherited — wraps SparListbox (selection, highlight, Field
// inheritance, hidden inputs); the bordered card. Root emits data-size; Spar
// emits data-invalid / data-disabled / data-required.
export const ListboxBase = createComponentBase<ListboxProps, 'root'>({
  name: 'Listbox',
  slots: ['root'] as const,
  classes: { root: 'tk-listbox' },
});

// @archetype react-enhancement — top band (subheading, title, badge); no Spar
// part. Emits data-type.
export const ListboxHeaderBase = createComponentBase<ListboxHeaderProps, 'root'>({
  name: 'ListboxHeader',
  slots: ['root'] as const,
  classes: { root: 'tk-listbox-header' },
});

// @archetype inherited — wraps SparListboxLabel (names the listbox).
export const ListboxTitleBase = createComponentBase<ListboxTitleProps, 'root'>({
  name: 'ListboxTitle',
  slots: ['root'] as const,
  classes: { root: 'tk-listbox-title' },
});

// @archetype react-enhancement — caption over the title; no Spar part.
export const ListboxSubheadingBase = createComponentBase<ListboxSubheadingProps, 'root'>({
  name: 'ListboxSubheading',
  slots: ['root'] as const,
  classes: { root: 'tk-listbox-subheading' },
});

// @archetype react-enhancement — role="search" band with a search field; no
// Spar part (it does not filter). Emits data-type.
export const ListboxSearchBase = createComponentBase<ListboxSearchProps, 'root' | 'input' | 'icon'>({
  name: 'ListboxSearch',
  slots: ['root', 'input', 'icon'] as const,
  classes: {
    root: 'tk-listbox-search',
    input: 'tk-listbox-search-input',
    icon: 'tk-listbox-search-icon',
  },
});

// @archetype inherited — wraps SparListboxContent (role="listbox", keyboard,
// aria-activedescendant); the scroll area.
export const ListboxContentBase = createComponentBase<ListboxContentProps, 'root'>({
  name: 'ListboxContent',
  slots: ['root'] as const,
  classes: { root: 'tk-listbox-content' },
});

// @archetype inherited — wraps SparListboxItem (role="option"). Emits
// data-variant; `startContent` / `text` / `label` / `description` /
// `indicator` are decorative react-enhancement slots.
export const ListboxItemBase = createComponentBase<ListboxItemProps, 'root' | 'startContent' | 'text' | 'label' | 'description' | 'indicator'>({
  name: 'ListboxItem',
  slots: ['root', 'startContent', 'text', 'label', 'description', 'indicator'] as const,
  classes: {
    root: 'tk-listbox-item',
    startContent: 'tk-listbox-item-start-content',
    text: 'tk-listbox-item-text',
    label: 'tk-listbox-item-label',
    description: 'tk-listbox-item-description',
    indicator: 'tk-listbox-item-indicator',
  },
});

// @archetype inherited — wraps SparListboxGroup (role="group").
export const ListboxGroupBase = createComponentBase<ListboxGroupProps, 'root'>({
  name: 'ListboxGroup',
  slots: ['root'] as const,
  classes: { root: 'tk-listbox-group' },
});

// @archetype inherited — wraps SparListboxGroupLabel.
export const ListboxGroupLabelBase = createComponentBase<ListboxGroupLabelProps, 'root'>({
  name: 'ListboxGroupLabel',
  slots: ['root'] as const,
  classes: { root: 'tk-listbox-group-label' },
});

// @archetype inherited — wraps SparListboxSeparator (presentational).
export const ListboxSeparatorBase = createComponentBase<ListboxSeparatorProps, 'root'>({
  name: 'ListboxSeparator',
  slots: ['root'] as const,
  classes: { root: 'tk-listbox-separator' },
});

// @archetype react-enhancement — role="status" frame shown instead of
// Listbox.Content when there is nothing to list; no Spar part.
export const ListboxEmptyBase = createComponentBase<ListboxEmptyProps, 'root'>({
  name: 'ListboxEmpty',
  slots: ['root'] as const,
  classes: { root: 'tk-listbox-empty' },
});
