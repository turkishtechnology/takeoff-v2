import { render } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';
import { Sidebar, SidebarGroup, SidebarGroupLabel, SidebarItem, SidebarSubmenu, SidebarSubmenuContent, SidebarSubmenuTrigger, SidebarTrigger } from '../index';

expect.extend(toHaveNoViolations);

const Example = ({ collapsed }: { collapsed?: boolean }) => (
  <Sidebar collapsed={collapsed}>
    <SidebarTrigger aria-label="Toggle sidebar">‹</SidebarTrigger>
    <SidebarGroup>
      <SidebarGroupLabel>Main</SidebarGroupLabel>
      <SidebarItem href="/home" current>
        Home
      </SidebarItem>
      <SidebarItem href="/flights" disabled>
        Flights
      </SidebarItem>
      <SidebarSubmenu defaultOpen>
        <SidebarSubmenuTrigger>Settings</SidebarSubmenuTrigger>
        <SidebarSubmenuContent>
          <SidebarItem href="/profile">Profile</SidebarItem>
        </SidebarSubmenuContent>
      </SidebarSubmenu>
    </SidebarGroup>
  </Sidebar>
);

describe('Sidebar Accessibility', () => {
  it('has no axe violations expanded and collapsed', async () => {
    const { container, rerender } = render(<Example collapsed={false} />);
    expect(await axe(container)).toHaveNoViolations();
    rerender(<Example collapsed />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
