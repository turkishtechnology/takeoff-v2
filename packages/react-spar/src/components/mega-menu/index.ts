import { MegaMenu as MegaMenuRoot } from './MegaMenu';
import { MegaMenuBody } from './MegaMenuBody';
import { MegaMenuCard } from './MegaMenuCard';
import { MegaMenuContent } from './MegaMenuContent';
import { MegaMenuDescription } from './MegaMenuDescription';
import { MegaMenuGrid } from './MegaMenuGrid';
import { MegaMenuGroup } from './MegaMenuGroup';
import { MegaMenuGroupTitle } from './MegaMenuGroupTitle';
import { MegaMenuItem } from './MegaMenuItem';
import { MegaMenuLink } from './MegaMenuLink';
import { MegaMenuList } from './MegaMenuList';
import { MegaMenuMedia } from './MegaMenuMedia';
import { MegaMenuSidebar } from './MegaMenuSidebar';
import { MegaMenuTab } from './MegaMenuTab';
import { MegaMenuTabList } from './MegaMenuTabList';
import { MegaMenuTabPanel } from './MegaMenuTabPanel';
import { MegaMenuTabs } from './MegaMenuTabs';
import { MegaMenuTitle } from './MegaMenuTitle';
import { MegaMenuTrigger } from './MegaMenuTrigger';

const MegaMenu = Object.assign(MegaMenuRoot, {
  List: MegaMenuList,
  Item: MegaMenuItem,
  Trigger: MegaMenuTrigger,
  Content: MegaMenuContent,
  Link: MegaMenuLink,
  Sidebar: MegaMenuSidebar,
  Tabs: MegaMenuTabs,
  TabList: MegaMenuTabList,
  Tab: MegaMenuTab,
  TabPanel: MegaMenuTabPanel,
  Media: MegaMenuMedia,
  Body: MegaMenuBody,
  Title: MegaMenuTitle,
  Description: MegaMenuDescription,
  Grid: MegaMenuGrid,
  Group: MegaMenuGroup,
  GroupTitle: MegaMenuGroupTitle,
  Card: MegaMenuCard,
});

export { MegaMenu };

export type {
  MegaMenuBodyProps,
  MegaMenuCardProps,
  MegaMenuContentProps,
  MegaMenuDescriptionProps,
  MegaMenuGridColumns,
  MegaMenuGridProps,
  MegaMenuGroupProps,
  MegaMenuGroupTitleProps,
  MegaMenuItemProps,
  MegaMenuLinkProps,
  MegaMenuListProps,
  MegaMenuMediaPlacement,
  MegaMenuMediaProps,
  MegaMenuOpenOn,
  MegaMenuProps,
  MegaMenuSidebarProps,
  MegaMenuSize,
  MegaMenuSurfaceVariant,
  MegaMenuTabListProps,
  MegaMenuTabPanelProps,
  MegaMenuTabProps,
  MegaMenuTabsProps,
  MegaMenuTitleProps,
  MegaMenuTriggerProps,
} from './types';
