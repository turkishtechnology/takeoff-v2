import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { axe } from 'vitest-axe';
import { describe, expect, it, vi } from 'vitest';

import { TakeoffSparProvider } from '../../provider';
import { render, screen } from '../../test-utils';

import { Listbox, type ListboxProps, type ListboxValue } from './index';

const Icon = () => <svg data-testid="icon" aria-hidden="true" />;

const Example = (props: Partial<ListboxProps>) => (
  <Listbox {...props}>
    <Listbox.Header>
      <Listbox.Subheading>4 items</Listbox.Subheading>
      <Listbox.Title>Destinations</Listbox.Title>
      <span>Badge</span>
    </Listbox.Header>
    <Listbox.Search />
    <Listbox.Content>
      <Listbox.Group>
        <Listbox.GroupLabel>Europe</Listbox.GroupLabel>
        <Listbox.Item value="ist" startContent={<Icon />} description="Istanbul Airport">
          Istanbul
        </Listbox.Item>
        <Listbox.Item value="lhr" disabled>
          London
        </Listbox.Item>
      </Listbox.Group>
      <Listbox.Separator />
      <Listbox.Item value="jfk" variant="info">
        New York
      </Listbox.Item>
      <Listbox.Item value="nrt" variant="danger">
        Tokyo
      </Listbox.Item>
    </Listbox.Content>
  </Listbox>
);

const option = (name: string | RegExp) => screen.getByRole('option', { name });

describe('Listbox', () => {
  describe('rendering', () => {
    it('renders the anatomy with its classes and slots', () => {
      const { container } = render(<Example defaultValue="ist" />);
      const root = container.querySelector('.tk-listbox');
      expect(root).toHaveAttribute('data-slot', 'root');
      expect(root).toHaveAttribute('data-size', 'base');

      for (const [className, slot] of [
        ['tk-listbox-header', 'root'],
        ['tk-listbox-subheading', 'root'],
        ['tk-listbox-title', 'root'],
        ['tk-listbox-search', 'root'],
        ['tk-listbox-search-input', 'input'],
        ['tk-listbox-search-icon', 'icon'],
        ['tk-listbox-content', 'root'],
        ['tk-listbox-group', 'root'],
        ['tk-listbox-group-label', 'root'],
        ['tk-listbox-item', 'root'],
        ['tk-listbox-item-start-content', 'start-content'],
        ['tk-listbox-item-text', 'text'],
        ['tk-listbox-item-label', 'label'],
        ['tk-listbox-item-description', 'description'],
        ['tk-listbox-item-indicator', 'indicator'],
        ['tk-listbox-separator', 'root'],
      ]) {
        expect(container.querySelector(`.${className}`), className).toHaveAttribute('data-slot', slot);
      }

      expect(container.querySelector('.tk-listbox-header')).toHaveAttribute('data-type', 'divided');
      expect(screen.getByRole('search')).toHaveAttribute('data-type', 'basic');
      expect(screen.getByRole('listbox', { name: 'Destinations' })).toHaveClass('tk-listbox-content');
      expect(screen.getByRole('group', { name: 'Europe' })).toHaveClass('tk-listbox-group');
      expect(container.querySelector('.tk-listbox-separator')).toHaveAttribute('aria-hidden', 'true');
    });

    it('takes a size, band types and item variants', () => {
      const { container } = render(
        <Listbox size="large">
          <Listbox.Header type="primary">
            <Listbox.Title>Title</Listbox.Title>
          </Listbox.Header>
          <Listbox.Search type="dark" />
          <Listbox.Content>
            <Listbox.Item value="a">A</Listbox.Item>
            <Listbox.Item value="b" variant="danger">
              B
            </Listbox.Item>
          </Listbox.Content>
        </Listbox>,
      );
      expect(container.querySelector('.tk-listbox')).toHaveAttribute('data-size', 'large');
      expect(container.querySelector('.tk-listbox-header')).toHaveAttribute('data-type', 'primary');
      expect(screen.getByRole('search')).toHaveAttribute('data-type', 'dark');
      expect(option('A')).toHaveAttribute('data-variant', 'neutral');
      expect(option('B')).toHaveAttribute('data-variant', 'danger');
    });

    it('links the description and skips empty start content and description', () => {
      const { container } = render(<Example />);
      expect(option(/Istanbul/)).toHaveAccessibleDescription('Istanbul Airport');
      expect(option('New York')).not.toHaveAttribute('aria-describedby');
      expect(container.querySelectorAll('.tk-listbox-item-start-content')).toHaveLength(1);
      expect(container.querySelectorAll('.tk-listbox-item-description')).toHaveLength(1);
    });

    it('shows the check indicator only on selected items', async () => {
      const { container } = render(<Example />);
      expect(container.querySelector('.tk-listbox-item-indicator')).toBeNull();
      await userEvent.click(option('New York'));
      expect(option('New York').querySelector('.tk-listbox-item-indicator')).toHaveAttribute('aria-hidden', 'true');
      expect(container.querySelectorAll('.tk-listbox-item-indicator')).toHaveLength(1);
    });

    it('renders an empty state as a polite status', () => {
      render(
        <Listbox>
          <Listbox.Search disabled />
          <Listbox.Empty>No Data</Listbox.Empty>
        </Listbox>,
      );
      const empty = screen.getByRole('status');
      expect(empty).toHaveClass('tk-listbox-empty');
      expect(empty).toHaveAttribute('aria-live', 'polite');
      expect(empty).toHaveTextContent('No Data');
      expect(screen.getByRole('searchbox')).toBeDisabled();
    });
  });

  describe('selection', () => {
    it('selects one item when uncontrolled', async () => {
      const onValueChange = vi.fn();
      render(<Example onValueChange={onValueChange} />);
      await userEvent.click(option('Tokyo'));
      expect(option('Tokyo')).toHaveAttribute('aria-selected', 'true');
      expect(option('Tokyo')).toHaveAttribute('data-state', 'checked');
      expect(onValueChange).toHaveBeenCalledWith('nrt');
      await userEvent.click(option('London'));
      expect(onValueChange).toHaveBeenCalledTimes(1);
    });

    it('toggles several items in multiple mode, controlled', async () => {
      const Controlled = () => {
        const [value, setValue] = useState<ListboxValue>(['jfk']);
        return (
          <>
            <Example multiple value={value} onValueChange={setValue} />
            <output>{JSON.stringify(value)}</output>
          </>
        );
      };
      render(<Controlled />);
      expect(screen.getByRole('listbox')).toHaveAttribute('aria-multiselectable', 'true');
      await userEvent.click(option(/Istanbul/));
      expect(screen.getByText('["jfk","ist"]')).toBeInTheDocument();
      await userEvent.click(option('New York'));
      expect(screen.getByText('["ist"]')).toBeInTheDocument();
    });

    it('drives the list from the keyboard', async () => {
      const onValueChange = vi.fn();
      render(<Example onValueChange={onValueChange} />);
      await userEvent.click(screen.getByRole('searchbox'));
      await userEvent.tab();
      expect(screen.getByRole('listbox')).toHaveFocus();
      expect(option(/Istanbul/)).toHaveAttribute('data-highlighted', '');
      await userEvent.keyboard('{ArrowDown}{Enter}');
      expect(onValueChange).toHaveBeenLastCalledWith('jfk');
    });

    it('passes state through to Spar: disabled, invalid, required and name', () => {
      const { container } = render(<Example disabled invalid required name="airport" defaultValue="jfk" />);
      const root = container.querySelector('.tk-listbox');
      expect(root).toHaveAttribute('data-disabled', '');
      expect(root).toHaveAttribute('data-invalid', '');
      const listbox = screen.getByRole('listbox');
      expect(listbox).toHaveAttribute('aria-invalid', 'true');
      expect(listbox).toHaveAttribute('aria-required', 'true');
      expect(listbox).toHaveAttribute('tabindex', '-1');
      expect(container.querySelector('input[type="hidden"][name="airport"]')).toHaveValue('jfk');
    });
  });

  describe('search', () => {
    it('reports the typed text, uncontrolled', async () => {
      const onValueChange = vi.fn();
      render(
        <Listbox>
          <Listbox.Search defaultValue="Is" onValueChange={onValueChange} />
        </Listbox>,
      );
      const field = screen.getByRole('searchbox', { name: 'Search' });
      expect(field).toHaveAttribute('placeholder', 'Search');
      expect(field).toHaveValue('Is');
      await userEvent.type(field, 't');
      expect(onValueChange).toHaveBeenLastCalledWith('Ist');
    });

    it('filters items through a controlled value', async () => {
      const Filtered = () => {
        const [query, setQuery] = useState('');
        const cities = ['Istanbul', 'Izmir', 'Ankara'].filter(city => city.toLowerCase().includes(query.toLowerCase()));
        return (
          <Listbox>
            <Listbox.Search value={query} onValueChange={setQuery} placeholder="Find a city" aria-label="Find" />
            {cities.length ? (
              <Listbox.Content aria-label="Cities">
                {cities.map(city => (
                  <Listbox.Item key={city} value={city}>
                    {city}
                  </Listbox.Item>
                ))}
              </Listbox.Content>
            ) : (
              <Listbox.Empty>No Data</Listbox.Empty>
            )}
          </Listbox>
        );
      };
      render(<Filtered />);
      const field = screen.getByRole('searchbox', { name: 'Find' });
      expect(field).toHaveAttribute('placeholder', 'Find a city');
      await userEvent.type(field, 'iz');
      expect(screen.getAllByRole('option')).toHaveLength(1);
      await userEvent.type(field, 'x');
      expect(screen.getByRole('status')).toHaveTextContent('No Data');
    });

    it('falls back to labels.search for a blank aria-label', () => {
      render(
        <Listbox labels={{ search: 'Ara' }}>
          <Listbox.Search aria-label=" " />
        </Listbox>,
      );
      expect(screen.getByRole('searchbox', { name: 'Ara' })).toHaveAttribute('placeholder', 'Ara');
    });
  });

  describe('customization', () => {
    it('lands classNames and slotProps on the owner nodes', () => {
      const { container } = render(
        <Listbox classNames={{ root: 'custom-root' }} slotProps={{ root: { title: 'root' } }} defaultValue="a">
          <Listbox.Header classNames={{ root: 'custom-header' }}>
            <Listbox.Subheading classNames={{ root: 'custom-subheading' }}>1 item</Listbox.Subheading>
            <Listbox.Title classNames={{ root: 'custom-title' }}>Title</Listbox.Title>
          </Listbox.Header>
          <Listbox.Search classNames={{ root: 'custom-search', input: 'custom-input', icon: 'custom-icon' }} slotProps={{ input: { title: 'input' } }} />
          <Listbox.Content classNames={{ root: 'custom-content' }}>
            <Listbox.Group classNames={{ root: 'custom-group' }}>
              <Listbox.GroupLabel classNames={{ root: 'custom-group-label' }}>Group</Listbox.GroupLabel>
              <Listbox.Item
                value="a"
                startContent={<Icon />}
                description="Desc"
                classNames={{
                  root: 'custom-item',
                  startContent: 'custom-start',
                  text: 'custom-text',
                  label: 'custom-label',
                  description: 'custom-description',
                  indicator: 'custom-indicator',
                }}
                slotProps={{ label: { title: 'label' } }}
              >
                A
              </Listbox.Item>
            </Listbox.Group>
            <Listbox.Separator classNames={{ root: 'custom-separator' }} />
          </Listbox.Content>
        </Listbox>,
      );
      expect(container.querySelector('.tk-listbox')).toHaveClass('custom-root');
      expect(container.querySelector('.tk-listbox')).toHaveAttribute('title', 'root');
      for (const [className, custom] of [
        ['tk-listbox-header', 'custom-header'],
        ['tk-listbox-subheading', 'custom-subheading'],
        ['tk-listbox-title', 'custom-title'],
        ['tk-listbox-search', 'custom-search'],
        ['tk-listbox-search-input', 'custom-input'],
        ['tk-listbox-search-icon', 'custom-icon'],
        ['tk-listbox-content', 'custom-content'],
        ['tk-listbox-group', 'custom-group'],
        ['tk-listbox-group-label', 'custom-group-label'],
        ['tk-listbox-item', 'custom-item'],
        ['tk-listbox-item-start-content', 'custom-start'],
        ['tk-listbox-item-text', 'custom-text'],
        ['tk-listbox-item-label', 'custom-label'],
        ['tk-listbox-item-description', 'custom-description'],
        ['tk-listbox-item-indicator', 'custom-indicator'],
        ['tk-listbox-separator', 'custom-separator'],
      ]) {
        expect(container.querySelector(`.${className}`), className).toHaveClass(custom);
      }
      expect(container.querySelector('.tk-listbox-item-label')).toHaveAttribute('title', 'label');
      expect(screen.getByRole('searchbox')).toHaveAttribute('title', 'input');
    });

    it('applies provider defaultProps, labels and part classNames', () => {
      const { container } = render(
        <TakeoffSparProvider
          components={{
            Listbox: { defaultProps: { size: 'small', labels: { search: 'Filter' } } },
            ListboxHeader: { defaultProps: { type: 'light' } },
            ListboxItem: { classNames: { root: 'theme-item' }, defaultProps: { variant: 'info' } },
            ListboxEmpty: { classNames: { root: 'theme-empty' } },
          }}
        >
          <Listbox>
            <Listbox.Header>
              <Listbox.Title>Title</Listbox.Title>
            </Listbox.Header>
            <Listbox.Search />
            <Listbox.Content>
              <Listbox.Item value="a">A</Listbox.Item>
            </Listbox.Content>
            <Listbox.Empty />
          </Listbox>
        </TakeoffSparProvider>,
      );
      expect(container.querySelector('.tk-listbox')).toHaveAttribute('data-size', 'small');
      expect(container.querySelector('.tk-listbox-header')).toHaveAttribute('data-type', 'light');
      expect(screen.getByRole('searchbox', { name: 'Filter' })).toBeInTheDocument();
      expect(option('A')).toHaveClass('theme-item');
      expect(option('A')).toHaveAttribute('data-variant', 'info');
      expect(screen.getByRole('status')).toHaveClass('theme-empty');
    });

    it('renders parts as other elements with as', () => {
      const { container } = render(
        <Listbox as="section">
          <Listbox.Header as="header">
            <Listbox.Subheading as="span">1</Listbox.Subheading>
            <Listbox.Title as="h3">Title</Listbox.Title>
          </Listbox.Header>
          <Listbox.Search as="form" />
          <Listbox.Content as="ul">
            <Listbox.Item as="li" value="a">
              A
            </Listbox.Item>
          </Listbox.Content>
          <Listbox.Empty as="p" />
        </Listbox>,
      );
      expect(container.querySelector('.tk-listbox')?.tagName).toBe('SECTION');
      expect(container.querySelector('.tk-listbox-header')?.tagName).toBe('HEADER');
      expect(container.querySelector('.tk-listbox-subheading')?.tagName).toBe('SPAN');
      expect(screen.getByRole('heading', { name: 'Title' })).toHaveClass('tk-listbox-title');
      expect(container.querySelector('.tk-listbox-search')?.tagName).toBe('FORM');
      expect(screen.getByRole('listbox').tagName).toBe('UL');
      expect(option('A').tagName).toBe('LI');
      expect(container.querySelector('.tk-listbox-empty')?.tagName).toBe('P');
    });

    it('throws when a part is used outside the root', () => {
      vi.spyOn(console, 'error').mockImplementation(() => {});
      expect(() => render(<Listbox.Item value="a">A</Listbox.Item>)).toThrow('Listbox.Item must be used within ListboxProvider');
      for (const part of [
        <Listbox.Header key="h" />,
        <Listbox.Title key="t" />,
        <Listbox.Subheading key="s" />,
        <Listbox.Search key="se" />,
        <Listbox.Content key="c" />,
        <Listbox.Group key="g" />,
        <Listbox.GroupLabel key="gl" />,
        <Listbox.Separator key="sp" />,
        <Listbox.Empty key="e" />,
      ]) {
        expect(() => render(part)).toThrow();
      }
      vi.restoreAllMocks();
    });
  });

  describe('accessibility', () => {
    it('has no axe violations single, multiple, invalid and empty', async () => {
      for (const props of [{ defaultValue: 'ist' }, { multiple: true, defaultValue: ['ist', 'jfk'] }, { invalid: true }]) {
        const { container, unmount } = render(<Example {...props} />);
        expect(await axe(container)).toHaveNoViolations();
        unmount();
      }
      const { container } = render(
        <Listbox>
          <Listbox.Search disabled />
          <Listbox.Empty>No Data</Listbox.Empty>
        </Listbox>,
      );
      expect(await axe(container)).toHaveNoViolations();
    });
  });
});
