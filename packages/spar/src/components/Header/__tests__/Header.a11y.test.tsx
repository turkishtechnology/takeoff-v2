import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe, toHaveNoViolations } from 'jest-axe';
import { Header, HeaderMenuToggle, HeaderNav, HeaderNavLink } from '../index';

expect.extend(toHaveNoViolations);

describe('Header accessibility', () => {
  it('has no a11y violations with the menu closed and open', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Header>
        <a href="/">Brand</a>
        <HeaderMenuToggle aria-label="Menu">≡</HeaderMenuToggle>
        <HeaderNav aria-label="Main">
          <HeaderNavLink href="/" active>
            Home
          </HeaderNavLink>
          <HeaderNavLink href="/flights">Flights</HeaderNavLink>
        </HeaderNav>
      </Header>,
    );

    expect(await axe(container)).toHaveNoViolations();
    await user.click(screen.getByRole('button', { name: 'Menu' }));
    expect(await axe(container)).toHaveNoViolations();
  });

  it('reaches the toggle and the links with Tab, and toggles with Enter and Space', async () => {
    const user = userEvent.setup();
    render(
      <Header>
        <HeaderMenuToggle aria-label="Menu" />
        <HeaderNav aria-label="Main">
          <HeaderNavLink href="/">Home</HeaderNavLink>
        </HeaderNav>
      </Header>,
    );

    await user.tab();
    const toggle = screen.getByRole('button', { name: 'Menu' });
    expect(toggle).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await user.keyboard(' ');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await user.tab();
    expect(screen.getByRole('link', { name: 'Home' })).toHaveFocus();
  });
});
