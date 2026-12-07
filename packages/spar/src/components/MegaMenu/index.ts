import { MegaMenu as MegaMenuRoot } from './MegaMenu';
import { MegaMenuList } from './MegaMenuList';
import { MegaMenuItem } from './MegaMenuItem';
import { MegaMenuTrigger } from './MegaMenuTrigger';
import { MegaMenuContent } from './MegaMenuContent';
import { MegaMenuLink } from './MegaMenuLink';
import { MegaMenuTab } from './MegaMenuTab';
export { useMegaMenuContext, useMegaMenuItemContext } from './hooks';

const MegaMenu = MegaMenuRoot as typeof MegaMenuRoot & {
  Root: typeof MegaMenuRoot;
  List: typeof MegaMenuList;
  Item: typeof MegaMenuItem;
  Trigger: typeof MegaMenuTrigger;
  Content: typeof MegaMenuContent;
  Link: typeof MegaMenuLink;
  Tab: typeof MegaMenuTab;
};

MegaMenu.Root = MegaMenuRoot;
MegaMenu.List = MegaMenuList;
MegaMenu.Item = MegaMenuItem;
MegaMenu.Trigger = MegaMenuTrigger;
MegaMenu.Content = MegaMenuContent;
MegaMenu.Link = MegaMenuLink;
MegaMenu.Tab = MegaMenuTab;

export { MegaMenu, MegaMenuRoot, MegaMenuList, MegaMenuItem, MegaMenuTrigger, MegaMenuContent, MegaMenuLink, MegaMenuTab };

export type {
  MegaMenuProps,
  MegaMenuListProps,
  MegaMenuItemProps,
  MegaMenuTriggerProps,
  MegaMenuTriggerRenderProps,
  MegaMenuContentProps,
  MegaMenuLinkProps,
  MegaMenuTabProps,
  MegaMenuOpenOn,
  MegaMenuContextValue,
  MegaMenuItemContextValue,
} from './types';
