import { axe } from 'vitest-axe';
import { describe, expect, it } from 'vitest';

import { TakeoffSparProvider } from '../../provider';
import { renderWithProvider as render, screen } from '../../test-utils';

import { MeterGroup, type MeterGroupItem } from './index';

const items: MeterGroupItem[] = [
  { label: 'Apps', value: 16 },
  { label: 'Messages', value: 8 },
  { label: 'Media', value: 24, color: 'purple' },
];

const segments = (root: HTMLElement) => Array.from(root.querySelectorAll<HTMLElement>('.tk-meter-group-segment'));
const segmentSize = (segment: HTMLElement) => segment.style.getPropertyValue('--tk-meter-group-segment-size');

describe('MeterGroup (compound)', () => {
  describe('rendering', () => {
    it('renders the root as a named group with the root slot contract', () => {
      render(<MeterGroup data-testid="group" value={items} />);

      const root = screen.getByTestId('group');
      expect(root.tagName).toBe('DIV');
      expect(root).toHaveClass('tk-meter-group');
      expect(root).toHaveAttribute('data-slot', 'root');
      expect(screen.getByRole('group', { name: 'Meter group' })).toBe(root);
    });

    it('emits the default orientation and size', () => {
      render(<MeterGroup data-testid="group" value={items} />);

      const root = screen.getByTestId('group');
      expect(root).toHaveAttribute('data-orientation', 'horizontal');
      expect(root).toHaveAttribute('data-size', 'base');
    });

    it.each([
      ['vertical', 'small'],
      ['horizontal', 'large'],
    ] as const)('emits orientation=%s and size=%s', (orientation, size) => {
      render(<MeterGroup data-testid="group" value={items} orientation={orientation} size={size} />);

      const root = screen.getByTestId('group');
      expect(root).toHaveAttribute('data-orientation', orientation);
      expect(root).toHaveAttribute('data-size', size);
      expect(root.querySelector('.tk-meter-group-legend')).toHaveAttribute('data-orientation', orientation);
      expect(root).not.toHaveAttribute('orientation');
      expect(root).not.toHaveAttribute('size');
    });

    it('renders the legend then the rail when it has no children', () => {
      render(<MeterGroup data-testid="group" value={items} />);

      const root = screen.getByTestId('group');
      expect(Array.from(root.children).map(child => child.className)).toEqual(['tk-meter-group-legend', 'tk-meter-group-rail']);
    });

    it('renders the rail then the legend when vertical and childless', () => {
      render(<MeterGroup data-testid="group" value={items} orientation="vertical" />);

      const root = screen.getByTestId('group');
      expect(Array.from(root.children).map(child => child.className)).toEqual(['tk-meter-group-rail', 'tk-meter-group-legend']);
    });

    it('renders the composed parts in source order', () => {
      render(
        <MeterGroup data-testid="group" value={items}>
          <MeterGroup.Rail />
          <MeterGroup.Cards />
        </MeterGroup>,
      );

      const root = screen.getByTestId('group');
      expect(Array.from(root.children).map(child => child.className)).toEqual(['tk-meter-group-rail', 'tk-meter-group-cards']);
    });

    it('renders as another element through `as`', () => {
      render(<MeterGroup as="section" data-testid="group" value={items} />);

      expect(screen.getByTestId('group').tagName).toBe('SECTION');
    });

    it('renders an empty rail without a value', () => {
      render(<MeterGroup data-testid="group" />);

      expect(segments(screen.getByTestId('group'))).toHaveLength(0);
    });
  });

  describe('rail', () => {
    it('renders one meter per item with its value surface', () => {
      render(<MeterGroup value={items} max={200} />);

      const meters = screen.getAllByRole('meter');
      expect(meters).toHaveLength(3);
      expect(meters[0]).toHaveAccessibleName('Apps');
      expect(meters[0]).toHaveAttribute('aria-valuemin', '0');
      expect(meters[0]).toHaveAttribute('aria-valuemax', '200');
      expect(meters[0]).toHaveAttribute('aria-valuenow', '16');
      expect(meters[0]).toHaveAttribute('aria-valuetext', '8%');
      expect(meters[0]).toHaveClass('tk-meter-group-segment');
      expect(meters[0]).toHaveAttribute('data-slot', 'segment');
    });

    it('sizes each segment as its share of max', () => {
      render(<MeterGroup data-testid="group" value={items} />);

      expect(segments(screen.getByTestId('group')).map(segmentSize)).toEqual(['16%', '8%', '24%']);
    });

    it('cuts segments past max so the rail never overflows', () => {
      render(
        <MeterGroup
          data-testid="group"
          max={50}
          value={[
            { label: 'A', value: 30 },
            { label: 'B', value: 30 },
            { label: 'C', value: 10 },
          ]}
        />,
      );

      expect(segments(screen.getByTestId('group')).map(segmentSize)).toEqual(['60%', '40%', '0%']);
      expect(screen.getAllByRole('meter')[1]).toHaveAttribute('aria-valuetext', '60%');
    });

    it('counts negative and non-finite values as zero', () => {
      render(
        <MeterGroup
          data-testid="group"
          value={[
            { label: 'Negative', value: -5 },
            { label: 'NaN', value: Number.NaN },
          ]}
        />,
      );

      const meters = screen.getAllByRole('meter');
      expect(meters.map(meter => meter.getAttribute('aria-valuenow'))).toEqual(['0', '0']);
      expect(segments(screen.getByTestId('group')).map(segmentSize)).toEqual(['0%', '0%']);
    });

    it.each([0, -10, Number.POSITIVE_INFINITY])('falls back to a max of 100 for max=%s', max => {
      render(<MeterGroup value={items} max={max} />);

      expect(screen.getAllByRole('meter')[0]).toHaveAttribute('aria-valuemax', '100');
    });

    it('fills colours by index and keeps an explicit colour', () => {
      const many = ['a', 'b', 'c', 'd', 'e', 'f', 'g'].map(label => ({ label, value: 1 }));
      render(<MeterGroup value={[...many, { label: 'h', value: 1, color: 'dark' }]} />);

      expect(screen.getAllByRole('meter').map(meter => meter.getAttribute('data-variant'))).toEqual(['info', 'success', 'danger', 'warning', 'purple', 'dark', 'info', 'dark']);
    });

    it('merges segment slotProps under the meter invariants', () => {
      render(
        <MeterGroup value={items}>
          <MeterGroup.Rail slotProps={{ segment: { role: 'img', title: 'segment', style: { opacity: 0.5 } } as never }} classNames={{ segment: 'custom-segment' }} />
        </MeterGroup>,
      );

      const [first] = screen.getAllByRole('meter');
      expect(first).toHaveAttribute('title', 'segment');
      expect(first).toHaveClass('tk-meter-group-segment', 'custom-segment');
      expect(first.style.opacity).toBe('0.5');
      expect(first.style.getPropertyValue('--tk-meter-group-segment-size')).toBe('16%');
    });
  });

  describe('legend', () => {
    it('renders one hidden item per value with the default template', () => {
      render(<MeterGroup data-testid="group" value={items} />);

      const legend = screen.getByTestId('group').querySelector('.tk-meter-group-legend');
      expect(legend?.tagName).toBe('UL');
      expect(legend).toHaveAttribute('aria-hidden', 'true');
      const legendItems = Array.from(legend?.querySelectorAll('li') ?? []);
      expect(legendItems.map(item => item.textContent)).toEqual(['Apps (16%)', 'Messages (8%)', 'Media (24%)']);
      expect(legendItems[0]).toHaveClass('tk-meter-group-legend-item');
      expect(legendItems[0]).toHaveAttribute('data-variant', 'info');
      expect(legendItems[0]).toHaveAttribute('data-marker', 'circle');
      expect(legendItems[2]).toHaveAttribute('data-variant', 'purple');
      expect(legendItems[0].querySelector('.tk-meter-group-legend-marker')).toHaveAttribute('data-slot', 'marker');
    });

    it('applies the legend marker and orientation to its default items', () => {
      render(
        <MeterGroup value={items}>
          <MeterGroup.Legend data-testid="legend" marker="line" orientation="vertical" />
        </MeterGroup>,
      );

      const legend = screen.getByTestId('legend');
      expect(legend).toHaveAttribute('data-orientation', 'vertical');
      expect(legend.querySelector('li')).toHaveAttribute('data-marker', 'line');
    });

    it('renders custom items instead of the default ones', () => {
      render(
        <MeterGroup value={items}>
          <MeterGroup.Legend data-testid="legend">
            <MeterGroup.LegendItem color="warning" marker="square">
              Custom
            </MeterGroup.LegendItem>
          </MeterGroup.Legend>
        </MeterGroup>,
      );

      const legendItems = screen.getByTestId('legend').querySelectorAll('li');
      expect(legendItems).toHaveLength(1);
      expect(legendItems[0]).toHaveTextContent('Custom');
      expect(legendItems[0]).toHaveAttribute('data-variant', 'warning');
      expect(legendItems[0]).toHaveAttribute('data-marker', 'square');
    });

    it('renders on its own as a readable horizontal list', () => {
      render(
        <MeterGroup.Legend data-testid="legend">
          <MeterGroup.LegendItem>First</MeterGroup.LegendItem>
          <MeterGroup.LegendItem icon={<svg data-testid="icon" />}>Second</MeterGroup.LegendItem>
        </MeterGroup.Legend>,
      );

      const legend = screen.getByTestId('legend');
      expect(legend).not.toHaveAttribute('aria-hidden');
      expect(legend).toHaveAttribute('data-orientation', 'horizontal');
      expect(screen.getAllByRole('listitem').map(item => item.textContent)).toEqual(['First', 'Second']);
      const [first, second] = screen.getAllByRole('listitem');
      expect(first).toHaveAttribute('data-variant', 'info');
      expect(first).toHaveAttribute('data-marker', 'circle');
      expect(second).toHaveAttribute('data-marker', 'icon');
      expect(screen.getByTestId('icon').parentElement).toHaveClass('tk-meter-group-legend-marker');
      expect(screen.getByTestId('icon').parentElement).toHaveAttribute('aria-hidden', 'true');
    });

    it('renders nothing inside a standalone legend without children', () => {
      render(<MeterGroup.Legend data-testid="legend" />);

      expect(screen.getByTestId('legend')).toBeEmptyDOMElement();
    });

    it('merges marker classNames and slotProps', () => {
      render(
        <MeterGroup.Legend>
          <MeterGroup.LegendItem classNames={{ marker: 'custom-marker' }} slotProps={{ marker: { id: 'marker' } }}>
            Item
          </MeterGroup.LegendItem>
        </MeterGroup.Legend>,
      );

      const marker = document.getElementById('marker');
      expect(marker).toHaveClass('tk-meter-group-legend-marker', 'custom-marker');
    });
  });

  describe('cards', () => {
    it('renders one hidden card per value with label, percentage, unit and icon', () => {
      render(
        <MeterGroup
          value={[
            { label: 'Fuel', value: 40, color: 'success', icon: <svg data-testid="fuel-icon" /> },
            { label: 'Cargo', value: 10 },
          ]}
        >
          <MeterGroup.Cards data-testid="cards" />
          <MeterGroup.Rail />
        </MeterGroup>,
      );

      const cards = screen.getByTestId('cards');
      expect(cards).toHaveClass('tk-meter-group-cards');
      expect(cards).toHaveAttribute('aria-hidden', 'true');
      const [fuel, cargo] = Array.from(cards.querySelectorAll<HTMLElement>('.tk-meter-group-card'));
      expect(fuel).toHaveAttribute('data-slot', 'card');
      expect(fuel).toHaveAttribute('data-variant', 'success');
      expect(fuel.querySelector('.tk-meter-group-card-label')).toHaveTextContent('Fuel');
      expect(fuel.querySelector('.tk-meter-group-card-value')).toHaveTextContent('40%');
      expect(fuel.querySelector('.tk-meter-group-card-unit')).toHaveTextContent('%');
      expect(fuel.querySelector('.tk-meter-group-card-icon')).toContainElement(screen.getByTestId('fuel-icon'));
      expect(cargo.querySelector('.tk-meter-group-card-icon')).toBeNull();
    });

    it('merges classNames and slotProps on the card slots', () => {
      render(
        <MeterGroup value={items}>
          <MeterGroup.Cards classNames={{ card: 'custom-card', cardLabel: 'custom-label' }} slotProps={{ cardValue: { title: 'value' } }} />
        </MeterGroup>,
      );

      const card = document.querySelector('.tk-meter-group-card');
      expect(card).toHaveClass('custom-card');
      expect(card?.querySelector('.tk-meter-group-card-label')).toHaveClass('custom-label');
      expect(card?.querySelector('.tk-meter-group-card-value')).toHaveAttribute('title', 'value');
    });
  });

  describe('labels', () => {
    it('applies instance labels over provider labels over the defaults', () => {
      render(
        <TakeoffSparProvider components={{ MeterGroup: { defaultProps: { labels: { legendItem: '{label} (%{percent})', cardUnit: 'pct' } } } }}>
          <MeterGroup value={[{ label: 'Apps', value: 16 }]} labels={{ valueText: '{value} of 100', cardUnit: '' }}>
            <MeterGroup.Legend />
            <MeterGroup.Rail />
            <MeterGroup.Cards />
          </MeterGroup>
        </TakeoffSparProvider>,
      );

      expect(document.querySelector('.tk-meter-group-legend-item')).toHaveTextContent('Apps (%16)');
      expect(screen.getByRole('meter')).toHaveAttribute('aria-valuetext', '16 of 100');
      // A blank override falls back to the next layer.
      expect(document.querySelector('.tk-meter-group-card-unit')).toHaveTextContent('pct');
    });
  });

  describe('accessible name', () => {
    it('takes a consumer aria-label', () => {
      render(<MeterGroup value={items} aria-label="Storage" />);

      expect(screen.getByRole('group', { name: 'Storage' })).toBeInTheDocument();
    });

    it('drops the default aria-label for a consumer aria-labelledby', () => {
      render(
        <>
          <span id="title">Disk</span>
          <MeterGroup value={items} aria-labelledby="title" />
        </>,
      );

      const group = screen.getByRole('group', { name: 'Disk' });
      expect(group).not.toHaveAttribute('aria-label');
    });
  });

  describe('theming', () => {
    it('applies theme default props, with instance props winning', () => {
      render(
        <TakeoffSparProvider components={{ MeterGroup: { defaultProps: { size: 'large', orientation: 'vertical' } } }}>
          <MeterGroup data-testid="group" value={items} orientation="horizontal" />
        </TakeoffSparProvider>,
      );

      const root = screen.getByTestId('group');
      expect(root).toHaveAttribute('data-size', 'large');
      expect(root).toHaveAttribute('data-orientation', 'horizontal');
    });

    it('merges theme and instance classNames and slotProps on every part', () => {
      render(
        <TakeoffSparProvider
          components={{
            MeterGroup: { classNames: { root: 'theme-root' } },
            MeterGroupRail: { classNames: { segment: 'theme-segment' } },
            MeterGroupLegend: { slotProps: { root: { id: 'theme-legend' } } },
            MeterGroupLegendItem: { classNames: { root: 'theme-item' } },
            MeterGroupCards: { classNames: { card: 'theme-card' } },
          }}
        >
          <MeterGroup data-testid="group" value={items} className="instance-root">
            <MeterGroup.Legend />
            <MeterGroup.Rail className="instance-rail" />
            <MeterGroup.Cards />
          </MeterGroup>
        </TakeoffSparProvider>,
      );

      const root = screen.getByTestId('group');
      expect(root).toHaveClass('tk-meter-group', 'theme-root', 'instance-root');
      expect(root.querySelector('.tk-meter-group-rail')).toHaveClass('instance-rail');
      expect(root.querySelector('.tk-meter-group-segment')).toHaveClass('theme-segment');
      expect(root.querySelector('.tk-meter-group-legend')).toHaveAttribute('id', 'theme-legend');
      expect(root.querySelector('.tk-meter-group-legend-item')).toHaveClass('theme-item');
      expect(root.querySelector('.tk-meter-group-card')).toHaveClass('theme-card');
    });
  });

  describe('accessibility', () => {
    it('has no a11y violations with a legend', async () => {
      const { container } = render(<MeterGroup value={items} aria-label="Storage" />);
      expect(await axe(container)).toHaveNoViolations();
    });

    it('has no a11y violations with cards, vertical', async () => {
      const { container } = render(
        <MeterGroup value={items} orientation="vertical" aria-label="Storage">
          <MeterGroup.Rail />
          <MeterGroup.Cards />
        </MeterGroup>,
      );
      expect(await axe(container)).toHaveNoViolations();
    });

    it('has no a11y violations as a standalone legend', async () => {
      const { container } = render(
        <MeterGroup.Legend>
          <MeterGroup.LegendItem>First</MeterGroup.LegendItem>
        </MeterGroup.Legend>,
      );
      expect(await axe(container)).toHaveNoViolations();
    });
  });

  describe('context boundaries', () => {
    it.each([
      ['Rail', () => <MeterGroup.Rail />],
      ['Cards', () => <MeterGroup.Cards />],
    ] as const)('throws when MeterGroup.%s renders outside the root', (name, Part) => {
      expect(() => render(<Part />)).toThrow(new RegExp(`MeterGroup\\.${name} must be used within MeterGroupProvider`));
    });
  });

  describe('display names', () => {
    it('sets dotted display names on every part', () => {
      expect(MeterGroup.displayName).toBe('MeterGroup');
      expect(MeterGroup.Rail.displayName).toBe('MeterGroup.Rail');
      expect(MeterGroup.Legend.displayName).toBe('MeterGroup.Legend');
      expect(MeterGroup.LegendItem.displayName).toBe('MeterGroup.LegendItem');
      expect(MeterGroup.Cards.displayName).toBe('MeterGroup.Cards');
    });
  });
});
