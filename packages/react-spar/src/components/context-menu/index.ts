import { DropdownGroup } from '../dropdown/DropdownGroup';
import { DropdownItem } from '../dropdown/DropdownItem';
import { DropdownLabel } from '../dropdown/DropdownLabel';
import { DropdownSeparator } from '../dropdown/DropdownSeparator';
import { DropdownViewport } from '../dropdown/DropdownViewport';

import { ContextMenu as ContextMenuRoot } from './ContextMenu';
import { ContextMenuContent } from './ContextMenuContent';
import { ContextMenuTrigger } from './ContextMenuTrigger';

// The item parts are Dropdown's: same components, classes and theme keys, so
// the item recipe and any item theme override apply to both menus.
const ContextMenu = Object.assign(ContextMenuRoot, {
  Trigger: ContextMenuTrigger,
  Content: ContextMenuContent,
  Viewport: DropdownViewport,
  Item: DropdownItem,
  Group: DropdownGroup,
  Label: DropdownLabel,
  Separator: DropdownSeparator,
});

export { ContextMenu };

export type {
  ContextMenuContentProps,
  ContextMenuGroupProps,
  ContextMenuItemProps,
  ContextMenuLabelProps,
  ContextMenuProps,
  ContextMenuSeparatorProps,
  ContextMenuSize,
  ContextMenuTriggerProps,
  ContextMenuViewportProps,
} from './types';
