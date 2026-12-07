import { Sidebar as SidebarRoot } from './Sidebar';
import { SidebarContent } from './SidebarContent';
import { SidebarFooter } from './SidebarFooter';
import { SidebarGroup } from './SidebarGroup';
import { SidebarGroupLabel } from './SidebarGroupLabel';
import { SidebarHeader } from './SidebarHeader';
import { SidebarItem } from './SidebarItem';
import { SidebarSearch } from './SidebarSearch';
import { SidebarSubmenu } from './SidebarSubmenu';
import { SidebarSubmenuContent } from './SidebarSubmenuContent';
import { SidebarSubmenuTrigger } from './SidebarSubmenuTrigger';
import { SidebarTrigger } from './SidebarTrigger';

const Sidebar = Object.assign(SidebarRoot, {
  Header: SidebarHeader,
  Trigger: SidebarTrigger,
  Search: SidebarSearch,
  Content: SidebarContent,
  Group: SidebarGroup,
  GroupLabel: SidebarGroupLabel,
  Item: SidebarItem,
  Submenu: SidebarSubmenu,
  SubmenuTrigger: SidebarSubmenuTrigger,
  SubmenuContent: SidebarSubmenuContent,
  Footer: SidebarFooter,
});

export { Sidebar };

export type {
  SidebarBandType,
  SidebarContentProps,
  SidebarFooterProps,
  SidebarGroupLabelProps,
  SidebarGroupProps,
  SidebarHeaderProps,
  SidebarItemProps,
  SidebarLabels,
  SidebarProps,
  SidebarRenderProps,
  SidebarSearchProps,
  SidebarSize,
  SidebarSubmenuContentProps,
  SidebarSubmenuProps,
  SidebarSubmenuTriggerProps,
  SidebarTriggerProps,
} from './types';
