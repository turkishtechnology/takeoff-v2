import { Listbox as ListboxRoot } from './Listbox';
import { ListboxContent } from './ListboxContent';
import { ListboxLabel } from './ListboxLabel';
import { ListboxItem } from './ListboxItem';
import { ListboxGroup } from './ListboxGroup';
import { ListboxGroupLabel } from './ListboxGroupLabel';
import { ListboxSeparator } from './ListboxSeparator';
export { useListboxContext } from './hooks';

const Listbox = ListboxRoot as typeof ListboxRoot & {
  Root: typeof ListboxRoot;
  Content: typeof ListboxContent;
  Label: typeof ListboxLabel;
  Item: typeof ListboxItem;
  Group: typeof ListboxGroup;
  GroupLabel: typeof ListboxGroupLabel;
  Separator: typeof ListboxSeparator;
};

Listbox.Root = ListboxRoot;
Listbox.Content = ListboxContent;
Listbox.Label = ListboxLabel;
Listbox.Item = ListboxItem;
Listbox.Group = ListboxGroup;
Listbox.GroupLabel = ListboxGroupLabel;
Listbox.Separator = ListboxSeparator;

export { Listbox, ListboxRoot, ListboxContent, ListboxLabel, ListboxItem, ListboxGroup, ListboxGroupLabel, ListboxSeparator };

export type {
  ListboxProps,
  ListboxOwnProps,
  ListboxValue,
  ListboxContextValue,
  ListboxContentProps,
  ListboxLabelProps,
  ListboxItemProps,
  ListboxItemOwnProps,
  ListboxItemRenderProps,
  ListboxGroupProps,
  ListboxGroupLabelProps,
  ListboxSeparatorProps,
} from './types';
