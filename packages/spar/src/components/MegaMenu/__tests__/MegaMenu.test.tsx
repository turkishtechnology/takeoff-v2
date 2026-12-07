import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState, type ReactNode } from 'react';
import { Header, HeaderMenuToggle, HeaderNav } from '../../Header';
import { Tabs, TabsContent, TabsList } from '../../Tabs';
import { MegaMenu, MegaMenuContent, MegaMenuItem, MegaMenuLink, MegaMenuList, MegaMenuTab, MegaMenuTrigger } from '../index';

type RootProps = Partial<Parameters<typeof MegaMenu>[0]>;

const renderMenu = (props: RootProps = {}, after?: ReactNode) =>
  render(
    <>
      <MegaMenu id="mm" aria-label="Main" {...props}>
        <MegaMenuList>
          <MegaMenuItem value="products">
            <MegaMenuTrigger>Products</MegaMenuTrigger>
            <MegaMenuContent>
              <MegaMenuLink href="/flights">Flights</MegaMenuLink>
              <MegaMenuLink href="/hotels">Hotels</MegaMenuLink>
            </MegaMenuContent>
          </MegaMenuItem>
          <MegaMenuItem value="company">
            <MegaMenuTrigger>Company</MegaMenuTrigger>
            <MegaMenuContent>
              <MegaMenuLink href="/about">About</MegaMenuLink>
            </MegaMenuContent>
          </MegaMenuItem>
          <MegaMenuItem value="help">
            <MegaMenuLink href="/help">Help</MegaMenuLink>
          </MegaMenuItem>
        </MegaMenuList>
      </MegaMenu>
      <button type="button">Outside</button>
      {after}
    </>,
  );

const trigger = (name: string) => screen.getByRole('button', { name });

// jsdom has no PointerEvent, so `fireEvent.pointer*` would drop `pointerType`.
class TestPointerEvent extends MouseEvent {
  readonly pointerType: string;
  constructor(type: string, init: PointerEventInit = {}) {
    super(type, init);
    this.pointerType = init.pointerType ?? '';
  }
}

beforeAll(() => {
  if (!('PointerEvent' in window)) {
    Object.defineProperty(window, 'PointerEvent', { configurable: true, writable: true, value: TestPointerEvent });
  }
});

const hover = (element: Element) => fireEvent.pointerEnter(element, { pointerType: 'mouse' });
const leave = (element: Element) => fireEvent.pointerLeave(element, { pointerType: 'mouse' });

describe('MegaMenu', () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  describe('rendering', () => {
    it('renders the list with closed triggers and no panels', () => {
      renderMenu();
      expect(screen.getByRole('list')).toHaveAttribute('data-orientation', 'horizontal');
      expect(trigger('Products')).toHaveAttribute('aria-expanded', 'false');
      expect(trigger('Products')).toHaveAttribute('type', 'button');
      expect(trigger('Products')).toHaveAttribute('id', 'mm-trigger-products');
      expect(screen.queryByRole('link', { name: 'Flights' })).not.toBeInTheDocument();
      expect(screen.getByLabelText('Main')).toHaveAttribute('data-state', 'closed');
    });

    it('points aria-controls at a mounted panel only', () => {
      render(
        <MegaMenu id="mm">
          <MegaMenuList>
            <MegaMenuItem value="a">
              <MegaMenuTrigger>A</MegaMenuTrigger>
            </MegaMenuItem>
            <MegaMenuItem value="b">
              <MegaMenuTrigger>B</MegaMenuTrigger>
              <MegaMenuContent forceMount>Panel</MegaMenuContent>
            </MegaMenuItem>
          </MegaMenuList>
        </MegaMenu>,
      );
      expect(trigger('A')).not.toHaveAttribute('aria-controls');
      expect(trigger('B')).toHaveAttribute('aria-controls', 'mm-content-b');
    });

    it('keeps a forceMount panel in the DOM, hidden while closed', async () => {
      const user = userEvent.setup();
      render(
        <MegaMenu openOn="click">
          <MegaMenuList>
            <MegaMenuItem value="a">
              <MegaMenuTrigger>A</MegaMenuTrigger>
              <MegaMenuContent forceMount data-testid="panel">
                Panel
              </MegaMenuContent>
            </MegaMenuItem>
          </MegaMenuList>
        </MegaMenu>,
      );
      const panel = screen.getByTestId('panel');
      expect(panel).not.toBeVisible();
      expect(panel).toHaveAttribute('data-state', 'closed');
      await user.click(trigger('A'));
      expect(panel).toBeVisible();
      expect(panel).toHaveAttribute('data-state', 'open');
      expect(panel).toHaveAttribute('aria-labelledby', trigger('A').id);
    });

    it('supports the compound aliases and the as prop', () => {
      render(
        <MegaMenu.Root as="nav" aria-label="Site" data-testid="root">
          <MegaMenu.List as="div" data-testid="list">
            <MegaMenu.Item as="div" value="a" data-testid="item">
              <MegaMenu.Trigger as="span" tabIndex={0}>
                A
              </MegaMenu.Trigger>
              <MegaMenu.Content as="section" forceMount data-testid="content">
                <MegaMenu.Link as="button" type="button">
                  Go
                </MegaMenu.Link>
              </MegaMenu.Content>
            </MegaMenu.Item>
          </MegaMenu.List>
        </MegaMenu.Root>,
      );
      expect(screen.getByTestId('root').tagName).toBe('NAV');
      expect(screen.getByTestId('list').tagName).toBe('DIV');
      expect(screen.getByTestId('item').tagName).toBe('DIV');
      expect(screen.getByTestId('content').tagName).toBe('SECTION');
      expect(screen.getByText('A').tagName).toBe('SPAN');
      expect(screen.getByText('A')).not.toHaveAttribute('type');
      expect(MegaMenu.Root).toBe(MegaMenu);
    });

    it('passes { isOpen } to function children', async () => {
      const user = userEvent.setup();
      render(
        <MegaMenu openOn="click">
          <MegaMenuList>
            <MegaMenuItem value="a">
              <MegaMenuTrigger>{({ isOpen }) => (isOpen ? 'Close A' : 'Open A')}</MegaMenuTrigger>
              <MegaMenuContent>Panel</MegaMenuContent>
            </MegaMenuItem>
          </MegaMenuList>
        </MegaMenu>,
      );
      await user.click(trigger('Open A'));
      expect(trigger('Close A')).toBeInTheDocument();
    });

    it('throws when parts are used outside their parents', () => {
      const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
      expect(() => render(<MegaMenuList />)).toThrow('MegaMenu components must be used within a MegaMenu');
      expect(() =>
        render(
          <MegaMenu>
            <MegaMenuTrigger>A</MegaMenuTrigger>
          </MegaMenu>,
        ),
      ).toThrow('MegaMenuTrigger and MegaMenuContent must be used within a MegaMenuItem');
      spy.mockRestore();
    });
  });

  describe('click and keyboard', () => {
    it('toggles a panel on click and reports the value', async () => {
      const user = userEvent.setup();
      const onValueChange = jest.fn();
      renderMenu({ openOn: 'click', onValueChange });

      await user.click(trigger('Products'));
      expect(trigger('Products')).toHaveAttribute('aria-expanded', 'true');
      expect(trigger('Products')).toHaveAttribute('aria-controls', 'mm-content-products');
      expect(screen.getByRole('link', { name: 'Flights' })).toBeInTheDocument();
      expect(onValueChange).toHaveBeenLastCalledWith('products');

      await user.click(trigger('Company'));
      expect(onValueChange).toHaveBeenLastCalledWith('company');
      expect(screen.queryByRole('link', { name: 'Flights' })).not.toBeInTheDocument();

      await user.click(trigger('Company'));
      expect(onValueChange).toHaveBeenLastCalledWith('');
      expect(onValueChange).toHaveBeenCalledTimes(3);
    });

    it('works controlled', async () => {
      const user = userEvent.setup();
      const Controlled = () => {
        const [value, setValue] = useState('company');
        return (
          <>
            <output>{value || 'none'}</output>
            <MegaMenu value={value} onValueChange={setValue}>
              <MegaMenuList>
                <MegaMenuItem value="company">
                  <MegaMenuTrigger>Company</MegaMenuTrigger>
                  <MegaMenuContent>About us</MegaMenuContent>
                </MegaMenuItem>
              </MegaMenuList>
            </MegaMenu>
          </>
        );
      };
      render(<Controlled />);
      expect(screen.getByText('About us')).toBeInTheDocument();
      await user.click(trigger('Company'));
      expect(screen.getByRole('status')).toHaveTextContent('none');
      expect(screen.queryByText('About us')).not.toBeInTheDocument();
    });

    it('stays as the controlled value says when the change is ignored', async () => {
      const user = userEvent.setup();
      const onValueChange = jest.fn();
      renderMenu({ value: 'products', onValueChange });
      await user.click(trigger('Products'));
      expect(onValueChange).toHaveBeenCalledWith('');
      expect(screen.getByRole('link', { name: 'Flights' })).toBeInTheDocument();
    });

    it('opens from defaultValue', () => {
      renderMenu({ defaultValue: 'company' });
      expect(screen.getByRole('link', { name: 'About' })).toBeInTheDocument();
    });

    it('moves focus between triggers and top-level links with the arrow keys', async () => {
      const user = userEvent.setup();
      renderMenu();
      trigger('Products').focus();
      await user.keyboard('{ArrowRight}');
      expect(trigger('Company')).toHaveFocus();
      await user.keyboard('{ArrowRight}');
      expect(screen.getByRole('link', { name: 'Help' })).toHaveFocus();
      await user.keyboard('{ArrowRight}');
      expect(trigger('Products')).toHaveFocus();
      await user.keyboard('{ArrowLeft}');
      expect(screen.getByRole('link', { name: 'Help' })).toHaveFocus();
      await user.keyboard('{Home}');
      expect(trigger('Products')).toHaveFocus();
      await user.keyboard('{End}');
      expect(screen.getByRole('link', { name: 'Help' })).toHaveFocus();
    });

    it('skips disabled items when moving with the arrow keys', async () => {
      const user = userEvent.setup();
      render(
        <MegaMenu>
          <MegaMenuList>
            <MegaMenuItem value="a">
              <MegaMenuTrigger>A</MegaMenuTrigger>
            </MegaMenuItem>
            <MegaMenuItem value="b" disabled>
              <MegaMenuTrigger>B</MegaMenuTrigger>
            </MegaMenuItem>
            <MegaMenuItem value="c">
              <MegaMenuLink href="/c" disabled>
                C
              </MegaMenuLink>
            </MegaMenuItem>
            <MegaMenuItem value="d">
              <MegaMenuTrigger>D</MegaMenuTrigger>
            </MegaMenuItem>
          </MegaMenuList>
        </MegaMenu>,
      );
      expect(trigger('B')).toBeDisabled();
      trigger('A').focus();
      await user.keyboard('{ArrowRight}');
      expect(trigger('D')).toHaveFocus();
    });

    it('opens with ArrowDown and focuses the first link of the panel', async () => {
      const user = userEvent.setup();
      renderMenu();
      trigger('Products').focus();
      await user.keyboard('{ArrowDown}');
      expect(trigger('Products')).toHaveAttribute('aria-expanded', 'true');
      expect(screen.getByRole('link', { name: 'Flights' })).toHaveFocus();
      // Arrow keys inside a panel are not the list's.
      await user.keyboard('{ArrowRight}');
      expect(screen.getByRole('link', { name: 'Flights' })).toHaveFocus();
    });

    it('uses ArrowUp / ArrowDown to move and ArrowRight to open when vertical', async () => {
      const user = userEvent.setup();
      renderMenu({ orientation: 'vertical' });
      expect(screen.getByRole('list')).toHaveAttribute('data-orientation', 'vertical');
      trigger('Products').focus();
      await user.keyboard('{ArrowDown}');
      expect(trigger('Company')).toHaveFocus();
      expect(trigger('Company')).toHaveAttribute('aria-expanded', 'false');
      await user.keyboard('{ArrowRight}');
      expect(screen.getByRole('link', { name: 'About' })).toHaveFocus();
    });

    it('does not open with the arrow key when the item has no panel', async () => {
      const user = userEvent.setup();
      const onValueChange = jest.fn();
      render(
        <MegaMenu onValueChange={onValueChange}>
          <MegaMenuList>
            <MegaMenuItem value="a">
              <MegaMenuTrigger>A</MegaMenuTrigger>
            </MegaMenuItem>
          </MegaMenuList>
        </MegaMenu>,
      );
      trigger('A').focus();
      await user.keyboard('{ArrowDown}');
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it('closes on Escape and returns focus to the trigger', async () => {
      const user = userEvent.setup();
      renderMenu();
      trigger('Products').focus();
      await user.keyboard('{ArrowDown}');
      await user.keyboard('{Escape}');
      expect(trigger('Products')).toHaveAttribute('aria-expanded', 'false');
      expect(trigger('Products')).toHaveFocus();
    });

    it('lets a consumer onKeyDown veto the Escape close', async () => {
      const user = userEvent.setup();
      renderMenu({ defaultValue: 'products', onKeyDown: event => event.preventDefault() });
      screen.getByRole('link', { name: 'Flights' }).focus();
      await user.keyboard('{Escape}');
      expect(trigger('Products')).toHaveAttribute('aria-expanded', 'true');
    });

    it('closes when focus moves outside the menu', async () => {
      const user = userEvent.setup();
      renderMenu({ openOn: 'click' });
      await user.click(trigger('Company'));
      await user.tab();
      expect(screen.getByRole('link', { name: 'About' })).toHaveFocus();
      expect(trigger('Company')).toHaveAttribute('aria-expanded', 'true');
      await user.tab();
      expect(screen.getByRole('link', { name: 'Help' })).toHaveFocus();
      expect(trigger('Company')).toHaveAttribute('aria-expanded', 'true');
      await user.tab();
      expect(screen.getByRole('button', { name: 'Outside' })).toHaveFocus();
      expect(trigger('Company')).toHaveAttribute('aria-expanded', 'false');
    });

    it('closes on a press outside the menu', async () => {
      const user = userEvent.setup();
      renderMenu({ defaultValue: 'products' });
      await user.click(document.body);
      expect(trigger('Products')).toHaveAttribute('aria-expanded', 'false');
    });

    it('lets a consumer onClick veto the toggle', async () => {
      const user = userEvent.setup();
      render(
        <MegaMenu>
          <MegaMenuList>
            <MegaMenuItem value="a">
              <MegaMenuTrigger onClick={event => event.preventDefault()}>A</MegaMenuTrigger>
              <MegaMenuContent>Panel</MegaMenuContent>
            </MegaMenuItem>
          </MegaMenuList>
        </MegaMenu>,
      );
      await user.click(trigger('A'));
      expect(trigger('A')).toHaveAttribute('aria-expanded', 'false');
    });

    it('disables every trigger with disabled', async () => {
      const user = userEvent.setup();
      renderMenu({ disabled: true });
      expect(trigger('Products')).toBeDisabled();
      expect(screen.getByLabelText('Main')).toHaveAttribute('data-disabled', '');
      await user.click(trigger('Products'));
      expect(trigger('Products')).toHaveAttribute('aria-expanded', 'false');
    });

    it('marks a non-button disabled trigger with aria-disabled and ignores it', () => {
      render(
        <MegaMenu>
          <MegaMenuList>
            <MegaMenuItem value="a" disabled>
              <MegaMenuTrigger as="span">A</MegaMenuTrigger>
              <MegaMenuContent>Panel</MegaMenuContent>
            </MegaMenuItem>
          </MegaMenuList>
        </MegaMenu>,
      );
      const span = screen.getByText('A');
      expect(span).toHaveAttribute('aria-disabled', 'true');
      fireEvent.click(span);
      fireEvent.keyDown(span, { key: 'ArrowDown' });
      hover(span);
      expect(span).toHaveAttribute('aria-expanded', 'false');
    });
  });

  describe('hover', () => {
    it('opens after openDelay and closes closeDelay after the pointer leaves', () => {
      jest.useFakeTimers();
      const onValueChange = jest.fn();
      renderMenu({ onValueChange });
      const root = screen.getByLabelText('Main');

      hover(root);
      hover(trigger('Products'));
      act(() => jest.advanceTimersByTime(149));
      expect(onValueChange).not.toHaveBeenCalled();
      act(() => jest.advanceTimersByTime(1));
      expect(onValueChange).toHaveBeenLastCalledWith('products');

      // Moving to another trigger switches at once.
      hover(trigger('Company'));
      expect(onValueChange).toHaveBeenLastCalledWith('company');

      leave(root);
      act(() => jest.advanceTimersByTime(299));
      expect(trigger('Company')).toHaveAttribute('aria-expanded', 'true');
      act(() => jest.advanceTimersByTime(1));
      expect(trigger('Company')).toHaveAttribute('aria-expanded', 'false');
      expect(onValueChange).toHaveBeenLastCalledWith('');
    });

    it('keeps the panel open when the pointer comes back in time', () => {
      jest.useFakeTimers();
      renderMenu({ defaultValue: 'products' });
      const root = screen.getByLabelText('Main');
      leave(root);
      act(() => jest.advanceTimersByTime(200));
      hover(root);
      act(() => jest.advanceTimersByTime(500));
      expect(trigger('Products')).toHaveAttribute('aria-expanded', 'true');
    });

    it('cancels a pending open when the pointer leaves the trigger first', () => {
      jest.useFakeTimers();
      const onValueChange = jest.fn();
      renderMenu({ onValueChange });
      hover(trigger('Products'));
      leave(trigger('Products'));
      act(() => jest.advanceTimersByTime(500));
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it('opens at once with openDelay 0', () => {
      renderMenu({ openDelay: 0 });
      hover(trigger('Products'));
      expect(trigger('Products')).toHaveAttribute('aria-expanded', 'true');
    });

    it('does not close a panel the pointer just opened when it is clicked', () => {
      renderMenu({ openDelay: 0 });
      hover(trigger('Products'));
      fireEvent.click(trigger('Products'));
      expect(trigger('Products')).toHaveAttribute('aria-expanded', 'true');
    });

    it('closes a hover-opened panel on a later click', () => {
      jest.useFakeTimers();
      renderMenu({ openDelay: 0 });
      hover(trigger('Products'));
      act(() => jest.advanceTimersByTime(600));
      fireEvent.click(trigger('Products'));
      expect(trigger('Products')).toHaveAttribute('aria-expanded', 'false');
    });

    it('ignores touch and pen hover, and hover with openOn="click"', () => {
      jest.useFakeTimers();
      const onValueChange = jest.fn();
      const { unmount } = renderMenu({ onValueChange });
      fireEvent.pointerEnter(trigger('Products'), { pointerType: 'touch' });
      act(() => jest.advanceTimersByTime(500));
      expect(onValueChange).not.toHaveBeenCalled();
      unmount();

      renderMenu({ onValueChange, openOn: 'click', defaultValue: 'products' });
      hover(trigger('Company'));
      leave(screen.getByLabelText('Main'));
      act(() => jest.advanceTimersByTime(1000));
      expect(onValueChange).not.toHaveBeenCalled();
    });
  });

  describe('links', () => {
    it('closes the panel when a link is pressed and marks the active link', async () => {
      const user = userEvent.setup();
      render(
        <MegaMenu defaultValue="a">
          <MegaMenuList>
            <MegaMenuItem value="a">
              <MegaMenuTrigger>A</MegaMenuTrigger>
              <MegaMenuContent>
                <MegaMenuLink href="#one" active>
                  One
                </MegaMenuLink>
              </MegaMenuContent>
            </MegaMenuItem>
          </MegaMenuList>
        </MegaMenu>,
      );
      const link = screen.getByRole('link', { name: 'One' });
      expect(link).toHaveAttribute('aria-current', 'page');
      expect(link).toHaveAttribute('data-active', '');
      expect(link).not.toHaveAttribute('data-mega-menu-nav');
      await user.click(link);
      expect(trigger('A')).toHaveAttribute('aria-expanded', 'false');
    });

    it('lets a consumer onClick keep the panel open', async () => {
      const user = userEvent.setup();
      render(
        <MegaMenu defaultValue="a">
          <MegaMenuList>
            <MegaMenuItem value="a">
              <MegaMenuTrigger>A</MegaMenuTrigger>
              <MegaMenuContent>
                <MegaMenuLink href="#one" aria-current="location" onClick={event => event.preventDefault()}>
                  One
                </MegaMenuLink>
              </MegaMenuContent>
            </MegaMenuItem>
          </MegaMenuList>
        </MegaMenu>,
      );
      expect(screen.getByRole('link', { name: 'One' })).toHaveAttribute('aria-current', 'location');
      await user.click(screen.getByRole('link', { name: 'One' }));
      expect(trigger('A')).toHaveAttribute('aria-expanded', 'true');
    });

    it('drops href and ignores presses on a disabled link', async () => {
      const user = userEvent.setup();
      const onClick = jest.fn();
      render(
        <MegaMenu>
          <MegaMenuList>
            <MegaMenuItem value="a">
              <MegaMenuLink href="/a" disabled onClick={onClick}>
                A
              </MegaMenuLink>
            </MegaMenuItem>
          </MegaMenuList>
        </MegaMenu>,
      );
      const link = screen.getByText('A');
      expect(link).not.toHaveAttribute('href');
      expect(link).toHaveAttribute('aria-disabled', 'true');
      expect(link).toHaveAttribute('data-disabled', '');
      await user.click(link);
      expect(onClick).not.toHaveBeenCalled();
    });
  });

  describe('inside a Header', () => {
    const renderInHeader = () =>
      render(
        <Header defaultOpen>
          <HeaderMenuToggle aria-label="Menu" />
          <HeaderNav aria-label="Main">
            <MegaMenu>
              <MegaMenuList>
                <MegaMenuItem value="a">
                  <MegaMenuTrigger>A</MegaMenuTrigger>
                  <MegaMenuContent>
                    <MegaMenuLink href="#one">One</MegaMenuLink>
                  </MegaMenuContent>
                </MegaMenuItem>
              </MegaMenuList>
            </MegaMenu>
          </HeaderNav>
        </Header>,
      );

    it('closes only the panel on Escape, leaving the header menu open', async () => {
      const user = userEvent.setup();
      renderInHeader();
      await user.click(trigger('A'));
      await user.keyboard('{Escape}');
      expect(trigger('A')).toHaveAttribute('aria-expanded', 'false');
      expect(screen.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'true');
      await user.keyboard('{Escape}');
      expect(screen.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'false');
    });

    it('closes the header menu when a panel link is pressed', async () => {
      const user = userEvent.setup();
      renderInHeader();
      await user.click(trigger('A'));
      await user.click(screen.getByRole('link', { name: 'One' }));
      expect(screen.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'false');
    });
  });

  describe('MegaMenuTab', () => {
    const renderTabs = (onPointerEnter?: (event: React.PointerEvent) => void) =>
      render(
        <Tabs defaultValue="one" orientation="vertical">
          <TabsList>
            <MegaMenuTab value="one">One</MegaMenuTab>
            <MegaMenuTab value="two" onPointerEnter={onPointerEnter}>
              Two
            </MegaMenuTab>
            <MegaMenuTab value="three" disabled>
              Three
            </MegaMenuTab>
          </TabsList>
          <TabsContent value="one">Panel one</TabsContent>
          <TabsContent value="two">Panel two</TabsContent>
          <TabsContent value="three">Panel three</TabsContent>
        </Tabs>,
      );

    it('selects a tab on mouse hover', () => {
      renderTabs();
      hover(screen.getByRole('tab', { name: 'Two' }));
      expect(screen.getByRole('tab', { name: 'Two' })).toHaveAttribute('aria-selected', 'true');
      hover(screen.getByRole('tab', { name: 'Three' }));
      expect(screen.getByRole('tab', { name: 'Two' })).toHaveAttribute('aria-selected', 'true');
      fireEvent.pointerEnter(screen.getByRole('tab', { name: 'One' }), { pointerType: 'touch' });
      expect(screen.getByRole('tab', { name: 'Two' })).toHaveAttribute('aria-selected', 'true');
    });

    it('lets a consumer onPointerEnter veto the hover selection', () => {
      renderTabs(event => event.preventDefault());
      hover(screen.getByRole('tab', { name: 'Two' }));
      expect(screen.getByRole('tab', { name: 'One' })).toHaveAttribute('aria-selected', 'true');
    });
  });
});
