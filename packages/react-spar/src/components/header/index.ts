import { Header as HeaderRoot } from './Header';
import { HeaderAction } from './HeaderAction';
import { HeaderActions } from './HeaderActions';
import { HeaderBar } from './HeaderBar';
import { HeaderBrand } from './HeaderBrand';
import { HeaderMenuToggle } from './HeaderMenuToggle';
import { HeaderNav } from './HeaderNav';
import { HeaderNavLink } from './HeaderNavLink';
import { HeaderSubBar } from './HeaderSubBar';
import { HeaderTopBar } from './HeaderTopBar';

const Header = Object.assign(HeaderRoot, {
  Bar: HeaderBar,
  TopBar: HeaderTopBar,
  SubBar: HeaderSubBar,
  Brand: HeaderBrand,
  Nav: HeaderNav,
  NavLink: HeaderNavLink,
  Actions: HeaderActions,
  Action: HeaderAction,
  MenuToggle: HeaderMenuToggle,
});

export { Header };

export type {
  HeaderActionProps,
  HeaderActionVariant,
  HeaderActionsProps,
  HeaderBarProps,
  HeaderBrandProps,
  HeaderMenuToggleProps,
  HeaderMenuToggleRenderProps,
  HeaderNavLinkProps,
  HeaderNavProps,
  HeaderNavVariant,
  HeaderProps,
  HeaderSize,
  HeaderSubBarProps,
  HeaderTopBarProps,
  HeaderType,
} from './types';
