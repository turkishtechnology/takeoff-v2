import { act, fireEvent, render, screen } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';
import { ContextMenu, ContextMenuContent, ContextMenuGroup, ContextMenuItem, ContextMenuLabel, ContextMenuSeparator, ContextMenuTrigger } from '../';

expect.extend(toHaveNoViolations);

afterEach(() => {
  act(() => {});
});

const Menu = () => (
  <ContextMenu>
    <ContextMenuTrigger data-testid="area">Right-click here</ContextMenuTrigger>
    <ContextMenuContent aria-label="Actions">
      <ContextMenuGroup aria-label="Edit">
        <ContextMenuLabel>Edit</ContextMenuLabel>
        <ContextMenuItem>Copy</ContextMenuItem>
        <ContextMenuItem disabled>Cut</ContextMenuItem>
      </ContextMenuGroup>
      <ContextMenuSeparator />
      <ContextMenuItem>Delete</ContextMenuItem>
    </ContextMenuContent>
  </ContextMenu>
);

describe('ContextMenu Accessibility', () => {
  it('has no violations when closed', async () => {
    const { container } = render(<Menu />);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('has no violations when open', async () => {
    render(<Menu />);
    fireEvent.contextMenu(screen.getByTestId('area'));
    // The panel is portalled to the body; the page-level landmark rule does not apply to a fixture.
    expect(await axe(document.body, { rules: { region: { enabled: false } } })).toHaveNoViolations();
  });

  it('exposes a named menu with menuitems and aria-disabled', () => {
    render(<Menu />);
    fireEvent.contextMenu(screen.getByTestId('area'));
    expect(screen.getByRole('menu', { name: 'Actions' })).toBeInTheDocument();
    expect(screen.getAllByRole('menuitem')).toHaveLength(3);
    expect(screen.getByRole('menuitem', { name: 'Cut' })).toHaveAttribute('aria-disabled', 'true');
  });
});
