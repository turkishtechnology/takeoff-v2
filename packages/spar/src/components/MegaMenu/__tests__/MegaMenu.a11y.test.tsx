import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe, toHaveNoViolations } from 'jest-axe';
import { MegaMenu, MegaMenuContent, MegaMenuItem, MegaMenuLink, MegaMenuList, MegaMenuTrigger } from '../index';

expect.extend(toHaveNoViolations);

describe('MegaMenu accessibility', () => {
  it('has no a11y violations with every panel closed and with one open', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <MegaMenu as="nav" aria-label="Main" openOn="click">
        <MegaMenuList>
          <MegaMenuItem value="products">
            <MegaMenuTrigger>Products</MegaMenuTrigger>
            <MegaMenuContent>
              <ul>
                <li>
                  <MegaMenuLink href="/flights">Flights</MegaMenuLink>
                </li>
              </ul>
            </MegaMenuContent>
          </MegaMenuItem>
          <MegaMenuItem value="help">
            <MegaMenuLink href="/help" active>
              Help
            </MegaMenuLink>
          </MegaMenuItem>
        </MegaMenuList>
      </MegaMenu>,
    );

    expect(await axe(container)).toHaveNoViolations();
    await user.click(screen.getByRole('button', { name: 'Products' }));
    expect(await axe(container)).toHaveNoViolations();
  });

  it('reaches the panel from its trigger with Tab', async () => {
    const user = userEvent.setup();
    render(
      <MegaMenu openOn="click">
        <MegaMenuList>
          <MegaMenuItem value="products">
            <MegaMenuTrigger>Products</MegaMenuTrigger>
            <MegaMenuContent>
              <MegaMenuLink href="/flights">Flights</MegaMenuLink>
            </MegaMenuContent>
          </MegaMenuItem>
        </MegaMenuList>
      </MegaMenu>,
    );

    await user.tab();
    expect(screen.getByRole('button', { name: 'Products' })).toHaveFocus();
    await user.keyboard('{Enter}');
    await user.tab();
    expect(screen.getByRole('link', { name: 'Flights' })).toHaveFocus();
  });
});
