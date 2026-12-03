import { Header as HeaderRoot } from './Header';
import { HeaderNav } from './HeaderNav';
import { HeaderNavLink } from './HeaderNavLink';
import { HeaderMenuToggle } from './HeaderMenuToggle';
export { useHeaderContext } from './hooks';

const Header = HeaderRoot as typeof HeaderRoot & {
  Root: typeof HeaderRoot;
  Nav: typeof HeaderNav;
  NavLink: typeof HeaderNavLink;
  MenuToggle: typeof HeaderMenuToggle;
};

Header.Root = HeaderRoot;
Header.Nav = HeaderNav;
Header.NavLink = HeaderNavLink;
Header.MenuToggle = HeaderMenuToggle;

export { Header, HeaderRoot, HeaderNav, HeaderNavLink, HeaderMenuToggle };

export type { HeaderProps, HeaderNavProps, HeaderNavLinkProps, HeaderMenuToggleProps, HeaderMenuToggleRenderProps, HeaderContextValue } from './types';
