import { ContextMenu as ContextMenuRoot } from './ContextMenu';
import { ContextMenuTrigger } from './ContextMenuTrigger';
import { ContextMenuContent } from './ContextMenuContent';
// The item model is DropdownMenu's: the same parts, under the context menu's names.
import { DropdownMenuItem as ContextMenuItem } from '../DropdownMenu/DropdownMenuItem';
import { DropdownMenuGroup as ContextMenuGroup } from '../DropdownMenu/DropdownMenuGroup';
import { DropdownMenuLabel as ContextMenuLabel } from '../DropdownMenu/DropdownMenuLabel';
import { DropdownMenuSeparator as ContextMenuSeparator } from '../DropdownMenu/DropdownMenuSeparator';
import { DropdownMenuViewport as ContextMenuViewport } from '../DropdownMenu/DropdownMenuViewport';

const ContextMenu = ContextMenuRoot as typeof ContextMenuRoot & {
  Root: typeof ContextMenuRoot;
  Trigger: typeof ContextMenuTrigger;
  Content: typeof ContextMenuContent;
  Viewport: typeof ContextMenuViewport;
  Item: typeof ContextMenuItem;
  Separator: typeof ContextMenuSeparator;
  Label: typeof ContextMenuLabel;
  Group: typeof ContextMenuGroup;
};

ContextMenu.Root = ContextMenuRoot;
ContextMenu.Trigger = ContextMenuTrigger;
ContextMenu.Content = ContextMenuContent;
ContextMenu.Viewport = ContextMenuViewport;
ContextMenu.Item = ContextMenuItem;
ContextMenu.Separator = ContextMenuSeparator;
ContextMenu.Label = ContextMenuLabel;
ContextMenu.Group = ContextMenuGroup;

export { ContextMenu, ContextMenuRoot, ContextMenuTrigger, ContextMenuContent, ContextMenuViewport, ContextMenuItem, ContextMenuSeparator, ContextMenuLabel, ContextMenuGroup };

export type {
  ContextMenuProps,
  ContextMenuTriggerProps,
  ContextMenuContentProps,
  ContextMenuViewportProps,
  ContextMenuItemProps,
  ContextMenuSeparatorProps,
  ContextMenuLabelProps,
  ContextMenuGroupProps,
} from './types';
