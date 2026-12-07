import type { ElementType, ReactNode } from 'react';
import type { ListboxItemProps as SparListboxItemProps, ListboxProps as SparListboxProps, ListboxValue, PolymorphicProps } from '@turkish-technology/spar';

import type { ClassNamesMap, SlotPropsMap } from '../../core';

export type { ListboxValue };

/** Item size scale (Figma `size`: 30 / 36 / 44px rows). */
export type ListboxSize = 'small' | 'base' | 'large';

/**
 * Band style of `Listbox.Header` / `Listbox.Search` (Figma `type`): `basic` is
 * plain, `divided` adds a separating border, `light` a light background,
 * `dark` and `primary` a filled band with light content.
 */
export type ListboxBandType = 'basic' | 'divided' | 'light' | 'dark' | 'primary';

/** Colour of an item's label and selection border (Figma `variant`). */
export type ListboxItemVariant = 'neutral' | 'info' | 'danger';

/**
 * User-facing strings of a Listbox. Empty and whitespace-only values fall back
 * to the default.
 */
export interface ListboxLabels {
  /** Accessible name and placeholder of `Listbox.Search`. @defaultValue 'Search' */
  search: string;
}

export type ListboxSlot = 'root';
export type ListboxHeaderSlot = 'root';
export type ListboxTitleSlot = 'root';
export type ListboxSubheadingSlot = 'root';
export type ListboxSearchSlot = 'root' | 'input' | 'icon';
export type ListboxContentSlot = 'root';
export type ListboxItemSlot = 'root' | 'startContent' | 'text' | 'label' | 'description' | 'indicator';
export type ListboxGroupSlot = 'root';
export type ListboxGroupLabelSlot = 'root';
export type ListboxSeparatorSlot = 'root';
export type ListboxEmptySlot = 'root';

interface PartOwnProps<TSlot extends string> {
  /** Per-slot class name overrides. */
  classNames?: ClassNamesMap<TSlot>;
  /** Per-slot HTML attribute overrides. */
  slotProps?: SlotPropsMap<TSlot>;
}

export interface ListboxOwnProps extends PartOwnProps<ListboxSlot> {
  /**
   * Size of the items. Emitted as `data-size`.
   * @defaultValue 'base'
   */
  size?: ListboxSize;
  /** Per-key overrides of the user-facing strings, merged over provider `defaultProps.labels`. */
  labels?: Partial<ListboxLabels>;
  /** Header, search, content (or empty state). */
  children?: ReactNode;
}

export type ListboxProps<T extends ElementType = 'div'> = PolymorphicProps<
  'div',
  T,
  ListboxOwnProps &
    // Spar Listbox selection and state. Nothing is excluded: `id` seeds the
    // ids the parts wire together and `name` submits the selection.
    Pick<SparListboxProps, 'id' | 'value' | 'defaultValue' | 'onValueChange' | 'multiple' | 'disabled' | 'invalid' | 'required' | 'name'>
>;

export interface ListboxBandOwnProps<TSlot extends string> extends PartOwnProps<TSlot> {
  /**
   * Band style. Emitted as `data-type`.
   * @defaultValue 'divided'
   */
  type?: ListboxBandType;
  /** `Listbox.Subheading`, `Listbox.Title` and trailing content such as a `Badge`. */
  children?: ReactNode;
}

export type ListboxHeaderProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T, ListboxBandOwnProps<ListboxHeaderSlot>>;

export interface ListboxTitleOwnProps extends PartOwnProps<ListboxTitleSlot> {
  /** The title. It names the listbox. */
  children?: ReactNode;
}

export type ListboxTitleProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T, ListboxTitleOwnProps>;

export interface ListboxSubheadingOwnProps extends PartOwnProps<ListboxSubheadingSlot> {
  /** The caption over the title, such as an item count. */
  children?: ReactNode;
}

export type ListboxSubheadingProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T, ListboxSubheadingOwnProps>;

export interface ListboxSearchOwnProps extends PartOwnProps<ListboxSearchSlot> {
  /**
   * Band style. Emitted as `data-type`.
   * @defaultValue 'basic'
   */
  'type'?: ListboxBandType;
  /** Controlled search text. */
  'value'?: string;
  /** Uncontrolled initial search text. */
  'defaultValue'?: string;
  /** Fires with the text on every edit. Render only the matching items. */
  'onValueChange'?: (value: string) => void;
  /**
   * Disables the field, as over an empty list.
   * @defaultValue false
   */
  'disabled'?: boolean;
  /** Placeholder. Defaults to `labels.search`. */
  'placeholder'?: string;
  /** Accessible name. Defaults to `labels.search`. */
  'aria-label'?: string;
}

export type ListboxSearchProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T, ListboxSearchOwnProps>;

export interface ListboxContentOwnProps extends PartOwnProps<ListboxContentSlot> {
  /** Items, groups and separators. */
  children?: ReactNode;
}

// The Spar listbox element has no props of its own: it is named through the
// native `aria-label` / `aria-labelledby` (or `Listbox.Title`).
export type ListboxContentProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T, ListboxContentOwnProps>;

export interface ListboxItemOwnProps extends PartOwnProps<ListboxItemSlot> {
  /**
   * Label colour and selection border. Emitted as `data-variant`.
   * @defaultValue 'neutral'
   */
  variant?: ListboxItemVariant;
  /** Content before the label: an icon, an `Avatar`, a `Sign`. */
  startContent?: ReactNode;
  /** Secondary line under the label, linked to the option by `aria-describedby`. */
  description?: ReactNode;
  /** The label. */
  children?: ReactNode;
}

export type ListboxItemProps<T extends ElementType = 'div'> = PolymorphicProps<
  'div',
  T,
  ListboxItemOwnProps &
    // Spar option identity and state. Spar's render-prop `children` is not
    // picked: the label sits inside the item's own chrome.
    Pick<SparListboxItemProps, 'value' | 'disabled' | 'textValue'>
>;

export interface ListboxGroupOwnProps extends PartOwnProps<ListboxGroupSlot> {
  /** `Listbox.GroupLabel` and the group's items. */
  children?: ReactNode;
}

export type ListboxGroupProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T, ListboxGroupOwnProps>;

export interface ListboxGroupLabelOwnProps extends PartOwnProps<ListboxGroupLabelSlot> {
  /** The group heading. It names the group. */
  children?: ReactNode;
}

export type ListboxGroupLabelProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T, ListboxGroupLabelOwnProps>;

export type ListboxSeparatorProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T, PartOwnProps<ListboxSeparatorSlot>>;

export interface ListboxEmptyOwnProps extends PartOwnProps<ListboxEmptySlot> {
  /** What an empty list shows, typically an `EmptyState`. */
  children?: ReactNode;
}

export type ListboxEmptyProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T, ListboxEmptyOwnProps>;

declare module '../../core/theme' {
  interface ComponentThemeRegistry {
    Listbox: import('../../core').ComponentThemeConfig<ListboxProps>;
    ListboxHeader: import('../../core').ComponentThemeConfig<ListboxHeaderProps>;
    ListboxTitle: import('../../core').ComponentThemeConfig<ListboxTitleProps>;
    ListboxSubheading: import('../../core').ComponentThemeConfig<ListboxSubheadingProps>;
    ListboxSearch: import('../../core').ComponentThemeConfig<ListboxSearchProps, ListboxSearchSlot>;
    ListboxContent: import('../../core').ComponentThemeConfig<ListboxContentProps>;
    ListboxItem: import('../../core').ComponentThemeConfig<ListboxItemProps, ListboxItemSlot>;
    ListboxGroup: import('../../core').ComponentThemeConfig<ListboxGroupProps>;
    ListboxGroupLabel: import('../../core').ComponentThemeConfig<ListboxGroupLabelProps>;
    ListboxSeparator: import('../../core').ComponentThemeConfig<ListboxSeparatorProps>;
    ListboxEmpty: import('../../core').ComponentThemeConfig<ListboxEmptyProps>;
  }
}
