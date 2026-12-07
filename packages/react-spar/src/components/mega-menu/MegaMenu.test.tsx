import userEvent from '@testing-library/user-event';
import { createRef, useState, type ElementType } from 'react';
import { axe } from 'vitest-axe';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { TakeoffSparProvider } from '../../provider';
import { render, screen } from '../../test-utils';
import { Header } from '../header';

import { MegaMenu, type MegaMenuProps } from './index';

const spyOnConsoleError = () => vi.spyOn(console, 'error');

const Panel = () => (
  <>
    <MegaMenu.Tabs defaultValue="flights">
      <MegaMenu.Sidebar variant="divided" data-testid="sidebar">
        <MegaMenu.GroupTitle>Explore</MegaMenu.GroupTitle>
        <MegaMenu.TabList>
          <MegaMenu.Tab value="flights" startContent={<svg data-testid="tab-icon" />}>
            Flights
          </MegaMenu.Tab>
          <MegaMenu.Tab value="hotels">Hotels</MegaMenu.Tab>
        </MegaMenu.TabList>
      </MegaMenu.Sidebar>
      <MegaMenu.TabPanel value="flights">
        <MegaMenu.Media placement="end" data-testid="media">
          <MegaMenu.Card href="#deals" image={<img src="data:," alt="" />}>
            <MegaMenu.Title>Deals</MegaMenu.Title>
            <MegaMenu.Description>Up to 40% off</MegaMenu.Description>
          </MegaMenu.Card>
        </MegaMenu.Media>
        <MegaMenu.Body>
          <MegaMenu.Title as="h2">Flights</MegaMenu.Title>
          <MegaMenu.Description as="p">Book, change and check in.</MegaMenu.Description>
          <MegaMenu.Grid columns={3}>
            <MegaMenu.Group>
              <MegaMenu.GroupTitle variant="light">Book</MegaMenu.GroupTitle>
              <MegaMenu.Link href="#book" startContent={<svg data-testid="link-icon" />} endContent={<span>New</span>}>
                Book a flight
                <MegaMenu.Description>One way or return</MegaMenu.Description>
              </MegaMenu.Link>
            </MegaMenu.Group>
          </MegaMenu.Grid>
        </MegaMenu.Body>
      </MegaMenu.TabPanel>
      <MegaMenu.TabPanel value="hotels">
        <MegaMenu.Body>
          <MegaMenu.Link href="#hotels">Find a hotel</MegaMenu.Link>
        </MegaMenu.Body>
      </MegaMenu.TabPanel>
    </MegaMenu.Tabs>
  </>
);

const AppMenu = ({ children, ...props }: MegaMenuProps<ElementType>) => (
  <MegaMenu id="mm" aria-label="Site" {...props}>
    <MegaMenu.List>
      <MegaMenu.Item value="travel">
        <MegaMenu.Trigger startContent={<svg data-testid="trigger-icon" />}>Travel</MegaMenu.Trigger>
        <MegaMenu.Content>
          <Panel />
        </MegaMenu.Content>
      </MegaMenu.Item>
      <MegaMenu.Item value="help">
        <MegaMenu.Link href="#help">Help</MegaMenu.Link>
      </MegaMenu.Item>
    </MegaMenu.List>
    {children}
  </MegaMenu>
);

const getRoot = () => screen.getByLabelText('Site');
const getTrigger = () => screen.getByRole('button', { name: 'Travel' });

describe('MegaMenu (compound)', () => {
  let consoleError: ReturnType<typeof spyOnConsoleError>;

  beforeEach(() => {
    consoleError = spyOnConsoleError();
  });

  afterEach(() => {
    expect(consoleError).not.toHaveBeenCalled();
    consoleError.mockRestore();
  });

  describe('rendering', () => {
    it('renders the canonical anatomy', () => {
      const { container } = render(<AppMenu defaultValue="travel" />);

      expect(getRoot()).toHaveClass('tk-mega-menu');
      expect(getRoot()).toHaveAttribute('data-slot', 'root');
      for (const cls of [
        'tk-mega-menu-list',
        'tk-mega-menu-item',
        'tk-mega-menu-trigger',
        'tk-mega-menu-content',
        'tk-mega-menu-link',
        'tk-mega-menu-sidebar',
        'tk-mega-menu-tabs',
        'tk-mega-menu-tab-list',
        'tk-mega-menu-tab',
        'tk-mega-menu-tab-panel',
        'tk-mega-menu-media',
        'tk-mega-menu-body',
        'tk-mega-menu-title',
        'tk-mega-menu-description',
        'tk-mega-menu-grid',
        'tk-mega-menu-group',
        'tk-mega-menu-group-title',
        'tk-mega-menu-card',
      ]) {
        expect(container.querySelector(`.${cls}`)).toHaveAttribute('data-slot', 'root');
      }
      expect(container.querySelector('.tk-mega-menu-trigger-content')).toHaveAttribute('data-slot', 'content');
      expect(container.querySelector('.tk-mega-menu-trigger-label')).toHaveAttribute('data-slot', 'label');
      expect(container.querySelector('.tk-mega-menu-trigger-indicator')).toHaveAttribute('data-slot', 'indicator');
      expect(container.querySelector('.tk-mega-menu-tab-content')).toHaveAttribute('data-slot', 'content');
      expect(container.querySelector('.tk-mega-menu-tab-label')).toHaveAttribute('data-slot', 'label');
      expect(container.querySelector('.tk-mega-menu-tab-indicator')).toHaveAttribute('data-slot', 'indicator');
      expect(container.querySelector('.tk-mega-menu-link-content')).toHaveAttribute('data-slot', 'content');
      expect(container.querySelector('.tk-mega-menu-link-body')).toHaveAttribute('data-slot', 'body');
      expect(container.querySelector('.tk-mega-menu-card-image')).toHaveAttribute('data-slot', 'image');
      expect(container.querySelector('.tk-mega-menu-card-body')).toHaveAttribute('data-slot', 'body');
    });

    it('emits default data attributes', () => {
      const { container } = render(
        <AppMenu defaultValue="travel">
          <MegaMenu.Sidebar data-testid="plain-sidebar" />
          <MegaMenu.Media data-testid="plain-media" />
          <MegaMenu.Grid data-testid="plain-grid" />
          <MegaMenu.GroupTitle data-testid="plain-title" />
        </AppMenu>,
      );
      expect(getRoot()).toHaveAttribute('data-size', 'base');
      expect(getRoot()).toHaveAttribute('data-orientation', 'horizontal');
      expect(getRoot()).toHaveAttribute('data-state', 'open');
      expect(screen.getByTestId('plain-sidebar')).toHaveAttribute('data-variant', 'basic');
      expect(screen.getByTestId('plain-media')).toHaveAttribute('data-placement', 'start');
      expect(screen.getByTestId('plain-grid')).toHaveAttribute('data-columns', '2');
      expect(screen.getByTestId('plain-title')).toHaveAttribute('data-variant', 'basic');
      expect(container.querySelector('.tk-mega-menu-tab')).toHaveAttribute('data-size', 'base');
    });

    it('emits size, variant, placement and columns', () => {
      const { container } = render(<AppMenu size="large" orientation="vertical" defaultValue="travel" />);
      expect(getRoot()).toHaveAttribute('data-size', 'large');
      expect(getRoot()).toHaveAttribute('data-orientation', 'vertical');
      expect(container.querySelector('.tk-mega-menu-tab')).toHaveAttribute('data-size', 'large');
      expect(screen.getByTestId('sidebar')).toHaveAttribute('data-variant', 'divided');
      expect(screen.getByTestId('media')).toHaveAttribute('data-placement', 'end');
      expect(container.querySelector('.tk-mega-menu-grid')).toHaveAttribute('data-columns', '3');
      expect(container.querySelector('.tk-mega-menu-group .tk-mega-menu-group-title')).toHaveAttribute('data-variant', 'light');
    });

    it('renders the content slots only when given', () => {
      render(<AppMenu defaultValue="travel" />);
      expect(screen.getByTestId('trigger-icon').parentElement).toHaveClass('tk-mega-menu-trigger-content');
      expect(screen.getByTestId('tab-icon').parentElement).toHaveClass('tk-mega-menu-tab-content');
      const link = screen.getByRole('link', { name: /Book a flight/ });
      expect(screen.getByTestId('link-icon').parentElement).toHaveAttribute('data-position', 'start');
      expect(screen.getByText('New').parentElement).toHaveAttribute('data-position', 'end');
      expect(link.querySelector('.tk-mega-menu-link-body')).toHaveTextContent('Book a flightOne way or return');
      expect(screen.getByRole('link', { name: 'Help' }).querySelector('.tk-mega-menu-link-content')).toBeNull();
      expect(screen.getByRole('tab', { name: 'Hotels' }).querySelector('.tk-mega-menu-tab-content')).toBeNull();
    });

    it('renders a card without the image slot when no image is given', () => {
      render(
        <MegaMenu>
          <MegaMenu.Card as="div" data-testid="card">
            Text
          </MegaMenu.Card>
        </MegaMenu>,
      );
      expect(screen.getByTestId('card').tagName).toBe('DIV');
      expect(screen.getByTestId('card').querySelector('.tk-mega-menu-card-image')).toBeNull();
    });

    it('names the category list, overridable, with empty falling back', () => {
      const { rerender } = render(
        <MegaMenu>
          <MegaMenu.Tabs defaultValue="a">
            <MegaMenu.TabList>
              <MegaMenu.Tab value="a">A</MegaMenu.Tab>
            </MegaMenu.TabList>
          </MegaMenu.Tabs>
        </MegaMenu>,
      );
      expect(screen.getByRole('tablist', { name: 'Categories' })).toHaveAttribute('aria-orientation', 'vertical');
      rerender(
        <MegaMenu>
          <MegaMenu.Tabs defaultValue="a">
            <MegaMenu.TabList aria-label="Kategoriler">
              <MegaMenu.Tab value="a">A</MegaMenu.Tab>
            </MegaMenu.TabList>
          </MegaMenu.Tabs>
        </MegaMenu>,
      );
      expect(screen.getByRole('tablist', { name: 'Kategoriler' })).toBeInTheDocument();
      rerender(
        <MegaMenu>
          <MegaMenu.Tabs defaultValue="a">
            <MegaMenu.TabList aria-label="">
              <MegaMenu.Tab value="a">A</MegaMenu.Tab>
            </MegaMenu.TabList>
          </MegaMenu.Tabs>
        </MegaMenu>,
      );
      expect(screen.getByRole('tablist', { name: 'Categories' })).toBeInTheDocument();
    });

    it('supports polymorphic rendering on every part', () => {
      render(
        <MegaMenu as="nav" aria-label="Site" defaultValue="a">
          <MegaMenu.List as="div" data-testid="list">
            <MegaMenu.Item as="div" value="a" data-testid="item">
              <MegaMenu.Trigger as="span" tabIndex={0} data-testid="trigger">
                A
              </MegaMenu.Trigger>
              <MegaMenu.Content as="section" data-testid="content">
                <MegaMenu.Sidebar as="aside" data-testid="sidebar" />
                <MegaMenu.Body as="section" data-testid="body">
                  <MegaMenu.Title as="h2">Title</MegaMenu.Title>
                  <MegaMenu.Description as="p">Text</MegaMenu.Description>
                  <MegaMenu.Grid as="ul" data-testid="grid">
                    <MegaMenu.Group as="li" data-testid="group">
                      <MegaMenu.GroupTitle as="h3">Group</MegaMenu.GroupTitle>
                      <MegaMenu.Link as="button" type="button">
                        Go
                      </MegaMenu.Link>
                    </MegaMenu.Group>
                  </MegaMenu.Grid>
                </MegaMenu.Body>
                <MegaMenu.Media as="figure" data-testid="media" />
              </MegaMenu.Content>
            </MegaMenu.Item>
          </MegaMenu.List>
        </MegaMenu>,
      );
      expect(screen.getByRole('navigation', { name: 'Site' })).toHaveClass('tk-mega-menu');
      expect(screen.getByTestId('list').tagName).toBe('DIV');
      expect(screen.getByTestId('item').tagName).toBe('DIV');
      expect(screen.getByTestId('trigger').tagName).toBe('SPAN');
      expect(screen.getByTestId('content').tagName).toBe('SECTION');
      expect(screen.getByTestId('sidebar').tagName).toBe('ASIDE');
      expect(screen.getByTestId('body').tagName).toBe('SECTION');
      expect(screen.getByRole('heading', { level: 2, name: 'Title' })).toHaveClass('tk-mega-menu-title');
      expect(screen.getByText('Text').tagName).toBe('P');
      expect(screen.getByTestId('grid').tagName).toBe('UL');
      expect(screen.getByTestId('group').tagName).toBe('LI');
      expect(screen.getByRole('heading', { level: 3, name: 'Group' })).toHaveClass('tk-mega-menu-group-title');
      expect(screen.getByRole('button', { name: 'Go' })).toHaveClass('tk-mega-menu-link');
      expect(screen.getByTestId('media').tagName).toBe('FIGURE');
    });

    it('forwards refs to the parts', () => {
      const rootRef = createRef<HTMLDivElement>();
      const triggerRef = createRef<HTMLButtonElement>();
      const contentRef = createRef<HTMLDivElement>();
      const linkRef = createRef<HTMLAnchorElement>();
      const tabRef = createRef<HTMLButtonElement>();
      const cardRef = createRef<HTMLAnchorElement>();
      const bodyRef = createRef<HTMLDivElement>();
      render(
        <MegaMenu ref={rootRef} defaultValue="a">
          <MegaMenu.List>
            <MegaMenu.Item value="a">
              <MegaMenu.Trigger ref={triggerRef}>A</MegaMenu.Trigger>
              <MegaMenu.Content ref={contentRef}>
                <MegaMenu.Tabs defaultValue="x">
                  <MegaMenu.TabList>
                    <MegaMenu.Tab ref={tabRef} value="x">
                      X
                    </MegaMenu.Tab>
                  </MegaMenu.TabList>
                </MegaMenu.Tabs>
                <MegaMenu.Body ref={bodyRef}>
                  <MegaMenu.Link ref={linkRef} href="#x">
                    X
                  </MegaMenu.Link>
                  <MegaMenu.Card ref={cardRef} href="#card">
                    Card
                  </MegaMenu.Card>
                </MegaMenu.Body>
              </MegaMenu.Content>
            </MegaMenu.Item>
          </MegaMenu.List>
        </MegaMenu>,
      );
      expect(rootRef.current).toHaveClass('tk-mega-menu');
      expect(triggerRef.current).toHaveClass('tk-mega-menu-trigger');
      expect(contentRef.current).toHaveClass('tk-mega-menu-content');
      expect(tabRef.current).toHaveClass('tk-mega-menu-tab');
      expect(bodyRef.current).toHaveClass('tk-mega-menu-body');
      expect(linkRef.current).toHaveClass('tk-mega-menu-link');
      expect(cardRef.current).toHaveClass('tk-mega-menu-card');
    });
  });

  describe('behavior', () => {
    it('opens on click uncontrolled and reports each change once', async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(<AppMenu openOn="click" onValueChange={onValueChange} />);

      expect(getTrigger()).toHaveAttribute('aria-expanded', 'false');
      expect(getTrigger()).toHaveAttribute('data-state', 'closed');
      await user.click(getTrigger());
      expect(getTrigger()).toHaveAttribute('aria-expanded', 'true');
      expect(getTrigger()).toHaveAttribute('aria-controls', 'mm-content-travel');
      expect(onValueChange).toHaveBeenCalledTimes(1);
      expect(onValueChange).toHaveBeenLastCalledWith('travel');

      await user.click(getTrigger());
      expect(onValueChange).toHaveBeenCalledTimes(2);
      expect(onValueChange).toHaveBeenLastCalledWith('');
    });

    it('follows the controlled value', async () => {
      const user = userEvent.setup();
      const Controlled = () => {
        const [value, setValue] = useState('travel');
        return <AppMenu value={value} onValueChange={setValue} />;
      };
      render(<Controlled />);
      expect(screen.getByRole('tablist')).toBeInTheDocument();
      await user.click(screen.getByRole('link', { name: /Book a flight/ }));
      expect(screen.queryByRole('tablist')).not.toBeInTheDocument();
    });

    it('opens with ArrowDown into the panel and closes with Escape', async () => {
      const user = userEvent.setup();
      render(<AppMenu />);
      getTrigger().focus();
      await user.keyboard('{ArrowDown}');
      expect(screen.getByRole('tab', { name: 'Flights' })).toHaveFocus();
      await user.keyboard('{Escape}');
      expect(getTrigger()).toHaveFocus();
      expect(getTrigger()).toHaveAttribute('aria-expanded', 'false');
    });

    it('switches categories with the arrow keys', async () => {
      const user = userEvent.setup();
      render(<AppMenu defaultValue="travel" />);
      await user.click(screen.getByRole('tab', { name: 'Flights' }));
      await user.keyboard('{ArrowDown}');
      expect(screen.getByRole('tab', { name: 'Hotels' })).toHaveAttribute('aria-selected', 'true');
      expect(screen.getByRole('link', { name: 'Find a hotel' })).toBeInTheDocument();
    });

    it('marks the active and disabled links through Spar', () => {
      render(
        <MegaMenu>
          <MegaMenu.List>
            <MegaMenu.Item value="a">
              <MegaMenu.Link href="#a" active>
                A
              </MegaMenu.Link>
            </MegaMenu.Item>
            <MegaMenu.Item value="b">
              <MegaMenu.Link href="#b" disabled>
                B
              </MegaMenu.Link>
            </MegaMenu.Item>
          </MegaMenu.List>
        </MegaMenu>,
      );
      expect(screen.getByRole('link', { name: 'A' })).toHaveAttribute('aria-current', 'page');
      expect(screen.getByRole('link', { name: 'A' })).toHaveAttribute('data-active', '');
      expect(screen.getByText('B').closest('.tk-mega-menu-link')).toHaveAttribute('data-disabled', '');
      expect(screen.getByText('B').closest('.tk-mega-menu-link')).not.toHaveAttribute('href');
    });

    it('closes the Header menu when a panel link is pressed', async () => {
      const user = userEvent.setup();
      render(
        <Header defaultOpen>
          <Header.Bar>
            <Header.MenuToggle />
            <Header.Nav>
              <AppMenu defaultValue="travel" />
            </Header.Nav>
          </Header.Bar>
        </Header>,
      );
      await user.click(screen.getByRole('link', { name: /Book a flight/ }));
      expect(screen.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'false');
      expect(getTrigger()).toHaveAttribute('aria-expanded', 'false');
    });
  });

  describe('customization', () => {
    it('applies provider theme defaultProps, classes and slotProps to the parts', () => {
      const { container } = render(
        <TakeoffSparProvider
          components={{
            MegaMenu: { defaultProps: { size: 'small' }, className: 'theme-root', slotProps: { root: { title: 'theme-title' } } },
            MegaMenuList: { className: 'theme-list' },
            MegaMenuItem: { className: 'theme-item' },
            MegaMenuTrigger: { classNames: { label: 'theme-trigger-label', indicator: 'theme-indicator' } },
            MegaMenuContent: { className: 'theme-content' },
            MegaMenuLink: { classNames: { body: 'theme-link-body' } },
            MegaMenuSidebar: { defaultProps: { variant: 'dark' } },
            MegaMenuTabs: { className: 'theme-tabs' },
            MegaMenuTabList: { className: 'theme-tab-list' },
            MegaMenuTab: { classNames: { label: 'theme-tab-label' } },
            MegaMenuTabPanel: { className: 'theme-tab-panel' },
            MegaMenuMedia: { defaultProps: { placement: 'top' } },
            MegaMenuBody: { className: 'theme-body' },
            MegaMenuTitle: { className: 'theme-title' },
            MegaMenuDescription: { className: 'theme-description' },
            MegaMenuGrid: { defaultProps: { columns: 1 } },
            MegaMenuGroup: { className: 'theme-group' },
            MegaMenuGroupTitle: { defaultProps: { variant: 'primary' } },
            MegaMenuCard: { classNames: { image: 'theme-card-image' } },
          }}
        >
          <MegaMenu aria-label="Site" defaultValue="a">
            <MegaMenu.List>
              <MegaMenu.Item value="a">
                <MegaMenu.Trigger>A</MegaMenu.Trigger>
                <MegaMenu.Content>
                  <MegaMenu.Tabs defaultValue="x">
                    <MegaMenu.Sidebar>
                      <MegaMenu.TabList>
                        <MegaMenu.Tab value="x">X</MegaMenu.Tab>
                      </MegaMenu.TabList>
                    </MegaMenu.Sidebar>
                    <MegaMenu.TabPanel value="x">
                      <MegaMenu.Media>
                        <MegaMenu.Card href="#c" image={<img src="data:," alt="" />}>
                          C
                        </MegaMenu.Card>
                      </MegaMenu.Media>
                      <MegaMenu.Body>
                        <MegaMenu.Title>T</MegaMenu.Title>
                        <MegaMenu.Description>D</MegaMenu.Description>
                        <MegaMenu.Grid>
                          <MegaMenu.Group>
                            <MegaMenu.GroupTitle>G</MegaMenu.GroupTitle>
                            <MegaMenu.Link href="#l">L</MegaMenu.Link>
                          </MegaMenu.Group>
                        </MegaMenu.Grid>
                      </MegaMenu.Body>
                    </MegaMenu.TabPanel>
                  </MegaMenu.Tabs>
                </MegaMenu.Content>
              </MegaMenu.Item>
            </MegaMenu.List>
          </MegaMenu>
        </TakeoffSparProvider>,
      );
      const q = (selector: string) => container.querySelector(selector);
      expect(getRoot()).toHaveClass('tk-mega-menu', 'theme-root');
      expect(getRoot()).toHaveAttribute('data-size', 'small');
      expect(getRoot()).toHaveAttribute('title', 'theme-title');
      expect(q('.tk-mega-menu-list')).toHaveClass('theme-list');
      expect(q('.tk-mega-menu-item')).toHaveClass('theme-item');
      expect(q('.tk-mega-menu-trigger-label')).toHaveClass('theme-trigger-label');
      expect(q('.tk-mega-menu-trigger-indicator')).toHaveClass('theme-indicator');
      expect(q('.tk-mega-menu-content')).toHaveClass('theme-content');
      expect(q('.tk-mega-menu-link-body')).toHaveClass('theme-link-body');
      expect(q('.tk-mega-menu-sidebar')).toHaveAttribute('data-variant', 'dark');
      expect(q('.tk-mega-menu-tabs')).toHaveClass('theme-tabs');
      expect(q('.tk-mega-menu-tab-list')).toHaveClass('theme-tab-list');
      expect(q('.tk-mega-menu-tab-label')).toHaveClass('theme-tab-label');
      expect(q('.tk-mega-menu-tab')).toHaveAttribute('data-size', 'small');
      expect(q('.tk-mega-menu-tab-panel')).toHaveClass('theme-tab-panel');
      expect(q('.tk-mega-menu-media')).toHaveAttribute('data-placement', 'top');
      expect(q('.tk-mega-menu-body')).toHaveClass('theme-body');
      expect(q('.tk-mega-menu-title')).toHaveClass('theme-title');
      expect(q('.tk-mega-menu-description')).toHaveClass('theme-description');
      expect(q('.tk-mega-menu-grid')).toHaveAttribute('data-columns', '1');
      expect(q('.tk-mega-menu-group')).toHaveClass('theme-group');
      expect(q('.tk-mega-menu-group-title')).toHaveAttribute('data-variant', 'primary');
      expect(q('.tk-mega-menu-card-image')).toHaveClass('theme-card-image');
    });

    it('lets instance props, classes and slotProps win over theme layers', () => {
      render(
        <TakeoffSparProvider components={{ MegaMenu: { defaultProps: { size: 'small' }, slotProps: { root: { title: 'theme-title' } } } }}>
          <AppMenu size="large" className="instance-root" slotProps={{ root: { title: 'instance-title' } }} />
        </TakeoffSparProvider>,
      );
      expect(getRoot()).toHaveAttribute('data-size', 'large');
      expect(getRoot()).toHaveClass('instance-root');
      expect(getRoot()).toHaveAttribute('title', 'instance-title');
    });

    it('lands classNames and slotProps on the inner slots of multi-slot parts', () => {
      render(
        <MegaMenu defaultValue="a">
          <MegaMenu.List>
            <MegaMenu.Item value="a">
              <MegaMenu.Trigger
                startContent={<svg />}
                classNames={{ root: 'trigger-root', content: 'trigger-content', label: 'trigger-label', indicator: 'trigger-indicator' }}
                slotProps={{ label: { title: 'label-title' } }}
              >
                A
              </MegaMenu.Trigger>
              <MegaMenu.Content>
                <MegaMenu.Link href="#l" startContent={<svg />} classNames={{ content: 'link-content', body: 'link-body' }} slotProps={{ body: { title: 'body-title' } }}>
                  L
                </MegaMenu.Link>
                <MegaMenu.Card href="#c" image={<img src="data:," alt="" />} classNames={{ image: 'card-image', body: 'card-body' }} slotProps={{ body: { title: 'card-title' } }}>
                  C
                </MegaMenu.Card>
                <MegaMenu.Tabs defaultValue="x">
                  <MegaMenu.TabList>
                    <MegaMenu.Tab
                      value="x"
                      startContent={<svg />}
                      classNames={{ content: 'tab-content', indicator: 'tab-indicator' }}
                      slotProps={{ label: { title: 'tab-title' } }}
                    >
                      X
                    </MegaMenu.Tab>
                  </MegaMenu.TabList>
                </MegaMenu.Tabs>
              </MegaMenu.Content>
            </MegaMenu.Item>
          </MegaMenu.List>
        </MegaMenu>,
      );
      const trigger = screen.getByRole('button', { name: 'A' });
      expect(trigger).toHaveClass('tk-mega-menu-trigger', 'trigger-root');
      expect(trigger.querySelector('.tk-mega-menu-trigger-content')).toHaveClass('trigger-content');
      expect(trigger.querySelector('.tk-mega-menu-trigger-label')).toHaveClass('trigger-label');
      expect(trigger.querySelector('.tk-mega-menu-trigger-label')).toHaveAttribute('title', 'label-title');
      expect(trigger.querySelector('.tk-mega-menu-trigger-indicator')).toHaveClass('trigger-indicator');
      const link = screen.getByRole('link', { name: 'L' });
      expect(link.querySelector('.tk-mega-menu-link-content')).toHaveClass('link-content');
      expect(link.querySelector('.tk-mega-menu-link-body')).toHaveAttribute('title', 'body-title');
      const card = screen.getByRole('link', { name: 'C' });
      expect(card.querySelector('.tk-mega-menu-card-image')).toHaveClass('card-image');
      expect(card.querySelector('.tk-mega-menu-card-body')).toHaveClass('card-body');
      expect(card.querySelector('.tk-mega-menu-card-body')).toHaveAttribute('title', 'card-title');
      const tab = screen.getByRole('tab', { name: 'X' });
      expect(tab.querySelector('.tk-mega-menu-tab-content')).toHaveClass('tab-content');
      expect(tab.querySelector('.tk-mega-menu-tab-indicator')).toHaveClass('tab-indicator');
      expect(tab.querySelector('.tk-mega-menu-tab-label')).toHaveAttribute('title', 'tab-title');
    });

    it('keeps the canonical data-* hooks above slotProps', () => {
      render(<AppMenu slotProps={{ root: { 'data-size': 'bogus' } as Record<string, string> }} />);
      expect(getRoot()).toHaveAttribute('data-size', 'base');
    });
  });

  describe('accessibility', () => {
    it('has no a11y violations closed and open', async () => {
      const user = userEvent.setup();
      const { container } = render(<AppMenu as="nav" openOn="click" />);
      expect(await axe(container)).toHaveNoViolations();
      await user.click(getTrigger());
      expect(await axe(container)).toHaveNoViolations();
    });
  });

  describe('context boundaries', () => {
    it.each([
      ['MegaMenu.List', () => <MegaMenu.List />],
      ['MegaMenu.Item', () => <MegaMenu.Item value="a" />],
      ['MegaMenu.Trigger', () => <MegaMenu.Trigger>A</MegaMenu.Trigger>],
      ['MegaMenu.Content', () => <MegaMenu.Content />],
      ['MegaMenu.Link', () => <MegaMenu.Link href="#a">A</MegaMenu.Link>],
      ['MegaMenu.Sidebar', () => <MegaMenu.Sidebar />],
      ['MegaMenu.Tabs', () => <MegaMenu.Tabs />],
      ['MegaMenu.TabList', () => <MegaMenu.TabList />],
      ['MegaMenu.Tab', () => <MegaMenu.Tab value="a">A</MegaMenu.Tab>],
      ['MegaMenu.TabPanel', () => <MegaMenu.TabPanel value="a" />],
      ['MegaMenu.Media', () => <MegaMenu.Media />],
      ['MegaMenu.Body', () => <MegaMenu.Body />],
      ['MegaMenu.Title', () => <MegaMenu.Title />],
      ['MegaMenu.Description', () => <MegaMenu.Description />],
      ['MegaMenu.Grid', () => <MegaMenu.Grid />],
      ['MegaMenu.Group', () => <MegaMenu.Group />],
      ['MegaMenu.GroupTitle', () => <MegaMenu.GroupTitle />],
      ['MegaMenu.Card', () => <MegaMenu.Card />],
    ])('throws the MegaMenu safe-context error naming %s when it renders outside the root', (name, renderLoose) => {
      consoleError.mockImplementation(() => {});
      expect(() => render(renderLoose())).toThrow(`${name} must be used within MegaMenuProvider`);
      consoleError.mockClear();
    });
  });
});
