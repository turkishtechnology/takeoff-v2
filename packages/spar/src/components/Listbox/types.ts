import type { ElementType, ReactNode } from 'react';
import type { PolymorphicProps } from '../../types';

/**
 * Selected value(s). A string in single mode (`''` when nothing is selected),
 * an array when `multiple` is set.
 */
export type ListboxValue = string | string[];

/**
 * Own props for the Listbox root.
 */
export interface ListboxOwnProps {
  /**
   * When `true`, any number of options can be selected; activating an option
   * toggles it.
   * @defaultValue false
   */
  multiple?: boolean;
  /** Controlled selected value(s). Match the `value` of the selected options. */
  value?: ListboxValue;
  /** Uncontrolled initial selected value(s). Used only on mount. */
  defaultValue?: ListboxValue;
  /**
   * Fired when the selection changes. The payload keeps the canonical shape:
   * a string in single mode, an array in multiple mode.
   */
  onValueChange?: (value: ListboxValue) => void;
  /**
   * Disables the whole list: it leaves the tab order and ignores keys and
   * clicks. Inherited from a surrounding `Field` when not set.
   * @defaultValue false
   */
  disabled?: boolean;
  /**
   * Marks the list invalid (`aria-invalid`). Inherited from a surrounding
   * `Field` when not set.
   * @defaultValue false
   */
  invalid?: boolean;
  /**
   * Marks a selection as required (`aria-required`). Inherited from a
   * surrounding `Field` when not set.
   * @defaultValue false
   */
  required?: boolean;
  /** Form field name. Each selected value is submitted as a hidden input. */
  name?: string;
}

/**
 * Props for the Listbox root: owns the selection, the highlighted option and
 * the ids its parts wire together. Renders a plain `div`; the `role="listbox"`
 * element is `ListboxContent`.
 */
export type ListboxProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T, ListboxOwnProps>;

/**
 * State a listbox exposes to its parts and to `useListboxContext`.
 */
export interface ListboxContextValue {
  /** The selection in its canonical shape (string or array). */
  value: ListboxValue;
  /** The selection as an array, whatever the mode. */
  selectedValues: string[];
  /** Whether several options can be selected. */
  multiple: boolean;
  /** Whether `value` is selected. */
  isSelected: (value: string) => boolean;
  /** Activates an option: selects it in single mode, toggles it in multiple mode. */
  selectItem: (value: string) => void;
  /** Value of the option the keyboard is on, or `null`. */
  highlightedValue: string | null;
  /** Moves the keyboard highlight. */
  setHighlightedValue: (value: string | null) => void;
  disabled: boolean;
  invalid: boolean;
  required: boolean;
  /** @internal */
  listboxId: string;
  /** @internal */
  getOptionId: (value: string) => string;
  /** @internal */
  labelId: string;
  /** @internal */
  hasLabel: boolean;
  /** @internal */
  setHasLabel: (hasLabel: boolean) => void;
  /** @internal Field label id, when a Field is in scope. */
  fieldLabelId: string | undefined;
  /** @internal Field description or error id, when a Field is in scope. */
  fieldDescribedBy: string | undefined;
  /** @internal */
  registerItem: (value: string, node: HTMLElement, textValue: string | undefined) => void;
  /** @internal */
  unregisterItem: (value: string) => void;
  /** @internal Mounted options in document order; a new function whenever the options change. */
  getItems: () => ListboxItemEntry[];
}

/**
 * @internal
 */
export interface ListboxItemEntry {
  value: string;
  node: HTMLElement;
  textValue: string;
  disabled: boolean;
}

/**
 * Props for ListboxContent: the `role="listbox"` element. It is a single tab
 * stop; the highlighted option is exposed through `aria-activedescendant`.
 * Name it with a `ListboxLabel`, a surrounding `Field`, or `aria-label`.
 */
export type ListboxContentProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T>;

/**
 * Props for ListboxLabel: a visible heading that names the listbox.
 */
export type ListboxLabelProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T>;

/**
 * Render props of `ListboxItem`'s function children.
 */
export interface ListboxItemRenderProps {
  isSelected: boolean;
  isHighlighted: boolean;
  disabled: boolean;
}

export interface ListboxItemOwnProps {
  /** The value this option contributes to the selection. Unique within the listbox. */
  value: string;
  /**
   * Disables the option: it cannot be selected and the keyboard skips it.
   * @defaultValue false
   */
  disabled?: boolean;
  /** Text typeahead matches against. Defaults to the option's text content. */
  textValue?: string;
  /** Content, or a function of the option state. */
  children?: ReactNode | ((state: ListboxItemRenderProps) => ReactNode);
}

/**
 * Props for ListboxItem: one `role="option"`.
 */
export type ListboxItemProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T, ListboxItemOwnProps>;

/**
 * Props for ListboxGroup: a `role="group"` of options, named by its
 * `ListboxGroupLabel` when one is rendered.
 */
export type ListboxGroupProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T>;

/**
 * Props for ListboxGroupLabel: the visible heading that names its group.
 */
export type ListboxGroupLabelProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T>;

/**
 * Props for ListboxSeparator: a divider between options or groups.
 * Presentational and hidden from assistive technology by default, since a
 * listbox may only own options and groups.
 */
export type ListboxSeparatorProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T>;

/**
 * @internal
 */
export interface ListboxGroupContextValue {
  labelId: string;
  setHasLabel: (hasLabel: boolean) => void;
}
