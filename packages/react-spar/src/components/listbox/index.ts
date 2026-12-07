import { Listbox as ListboxRoot } from './Listbox';
import { ListboxContent } from './ListboxContent';
import { ListboxEmpty } from './ListboxEmpty';
import { ListboxGroup } from './ListboxGroup';
import { ListboxGroupLabel } from './ListboxGroupLabel';
import { ListboxHeader } from './ListboxHeader';
import { ListboxItem } from './ListboxItem';
import { ListboxSearch } from './ListboxSearch';
import { ListboxSeparator } from './ListboxSeparator';
import { ListboxSubheading } from './ListboxSubheading';
import { ListboxTitle } from './ListboxTitle';

const Listbox = Object.assign(ListboxRoot, {
  Header: ListboxHeader,
  Subheading: ListboxSubheading,
  Title: ListboxTitle,
  Search: ListboxSearch,
  Content: ListboxContent,
  Item: ListboxItem,
  Group: ListboxGroup,
  GroupLabel: ListboxGroupLabel,
  Separator: ListboxSeparator,
  Empty: ListboxEmpty,
});

export { Listbox };

export type {
  ListboxBandType,
  ListboxContentProps,
  ListboxEmptyProps,
  ListboxGroupLabelProps,
  ListboxGroupProps,
  ListboxHeaderProps,
  ListboxItemProps,
  ListboxItemVariant,
  ListboxLabels,
  ListboxProps,
  ListboxSearchProps,
  ListboxSeparatorProps,
  ListboxSize,
  ListboxSubheadingProps,
  ListboxTitleProps,
  ListboxValue,
} from './types';
