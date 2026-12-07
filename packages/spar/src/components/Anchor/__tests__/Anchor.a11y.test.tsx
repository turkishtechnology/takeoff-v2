import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe, toHaveNoViolations } from 'jest-axe';
import { Anchor, AnchorLink } from '../index';

expect.extend(toHaveNoViolations);

describe('Anchor accessibility', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('has no a11y violations with a current and a disabled link', async () => {
    const { container } = render(
      <Anchor aria-label="On this page" value="#intro">
        <ul>
          <li>
            <AnchorLink href="#intro">Intro</AnchorLink>
            <ul>
              <li>
                <AnchorLink href="#install">Install</AnchorLink>
              </li>
            </ul>
          </li>
          <li>
            <AnchorLink href="#api" disabled>
              API
            </AnchorLink>
          </li>
        </ul>
      </Anchor>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });

  it('reaches enabled links with Tab and skips disabled ones', async () => {
    const user = userEvent.setup();
    render(
      <Anchor aria-label="On this page">
        <AnchorLink href="#intro">Intro</AnchorLink>
        <AnchorLink href="#install" disabled>
          Install
        </AnchorLink>
        <AnchorLink href="#api">API</AnchorLink>
      </Anchor>,
    );
    await user.tab();
    expect(screen.getByRole('link', { name: 'Intro' })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('link', { name: 'API' })).toHaveFocus();
  });
});
