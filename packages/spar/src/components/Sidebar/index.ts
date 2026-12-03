import { Sidebar as SidebarRoot } from './Sidebar';
import { SidebarTrigger } from './SidebarTrigger';
import { SidebarGroup } from './SidebarGroup';
import { SidebarGroupLabel } from './SidebarGroupLabel';
import { SidebarItem } from './SidebarItem';
import { SidebarSubmenu } from './SidebarSubmenu';
import { SidebarSubmenuTrigger } from './SidebarSubmenuTrigger';
import { SidebarSubmenuContent } from './SidebarSubmenuContent';
export { useSidebarContext } from './hooks';

const Sidebar = SidebarRoot as typeof SidebarRoot & {
  Root: typeof SidebarRoot;
  Trigger: typeof SidebarTrigger;
  Group: typeof SidebarGroup;
  GroupLabel: typeof SidebarGroupLabel;
  Item: typeof SidebarItem;
  Submenu: typeof SidebarSubmenu;
  SubmenuTrigger: typeof SidebarSubmenuTrigger;
  SubmenuContent: typeof SidebarSubmenuContent;
};

Sidebar.Root = SidebarRoot;
Sidebar.Trigger = SidebarTrigger;
Sidebar.Group = SidebarGroup;
Sidebar.GroupLabel = SidebarGroupLabel;
Sidebar.Item = SidebarItem;
Sidebar.Submenu = SidebarSubmenu;
Sidebar.SubmenuTrigger = SidebarSubmenuTrigger;
Sidebar.SubmenuContent = SidebarSubmenuContent;

export { Sidebar, SidebarRoot, SidebarTrigger, SidebarGroup, SidebarGroupLabel, SidebarItem, SidebarSubmenu, SidebarSubmenuTrigger, SidebarSubmenuContent };

export type {
  SidebarProps,
  SidebarOwnProps,
  SidebarContextValue,
  SidebarTriggerProps,
  SidebarTriggerOwnProps,
  SidebarTriggerRenderProps,
  SidebarGroupProps,
  SidebarGroupLabelProps,
  SidebarItemProps,
  SidebarItemOwnProps,
  SidebarSubmenuProps,
  SidebarSubmenuTriggerProps,
  SidebarSubmenuTriggerOwnProps,
  SidebarSubmenuTriggerRenderProps,
  SidebarSubmenuContentProps,
} from './types';
