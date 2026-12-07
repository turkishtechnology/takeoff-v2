import { axe } from 'vitest-axe';
import { describe, expect, it } from 'vitest';

import { TakeoffSparProvider } from '../../provider';
import { renderWithProvider as render, screen } from '../../test-utils';

import { Description } from './index';

const renderDescription = (rootProps: Parameters<typeof Description>[0] = {}) =>
  render(
    <Description aria-label="Flight details" {...rootProps}>
      <Description.Item>
        <Description.Label>Flight</Description.Label>
        <Description.Value>TK 1923</Description.Value>
      </Description.Item>
      <Description.Item>
        <Description.Label icon={<svg data-testid="icon" />}>Gate</Description.Label>
        <Description.Value>B12</Description.Value>
      </Description.Item>
    </Description>,
  );

describe('Description (compound)', () => {
  describe('rendering', () => {
    it('renders a description list of term/definition groups', () => {
      const { container } = renderDescription();

      const list = container.querySelector('dl')!;
      expect(list).toHaveClass('tk-description');
      expect(list).toHaveAttribute('data-slot', 'root');

      const items = list.querySelectorAll(':scope > div');
      expect(items).toHaveLength(2);
      expect(items[0]).toHaveClass('tk-description-item');
      expect(items[0]).toHaveAttribute('data-slot', 'root');

      const term = screen.getByText('Flight');
      expect(term.tagName).toBe('DT');
      expect(term).toHaveClass('tk-description-label');
      expect(term).toHaveAttribute('data-slot', 'root');

      const definition = screen.getByText('TK 1923');
      expect(definition.tagName).toBe('DD');
      expect(definition).toHaveClass('tk-description-value');
      expect(definition).toHaveAttribute('data-slot', 'root');
    });

    it('emits the default type, columns and orientation', () => {
      const { container } = renderDescription();

      const list = container.querySelector('dl')!;
      expect(list).toHaveAttribute('data-type', 'unaligned');
      expect(list).toHaveAttribute('data-columns', '1');
      expect(list).toHaveAttribute('data-orientation', 'horizontal');
      expect(list.querySelector('.tk-description-item')).toHaveAttribute('data-orientation', 'horizontal');
    });

    it.each([
      ['aligned', 3, 'vertical'],
      ['unaligned', 4, 'horizontal'],
    ] as const)('emits type=%s, columns=%s and orientation=%s', (type, columns, orientation) => {
      const { container } = renderDescription({ type, columns, orientation });

      const list = container.querySelector('dl')!;
      expect(list).toHaveAttribute('data-type', type);
      expect(list).toHaveAttribute('data-columns', String(columns));
      expect(list).toHaveAttribute('data-orientation', orientation);
      for (const item of list.querySelectorAll('.tk-description-item')) {
        expect(item).toHaveAttribute('data-orientation', orientation);
      }
    });

    it('does not forward its own props as DOM attributes', () => {
      const { container } = renderDescription({ type: 'aligned', columns: 2, orientation: 'vertical', separator: '-' });

      const list = container.querySelector('dl')!;
      for (const name of ['type', 'columns', 'orientation', 'separator']) {
        expect(list).not.toHaveAttribute(name);
      }
      expect(list.querySelector('.tk-description-item')).not.toHaveAttribute('orientation');
    });

    it('lets an item override the root orientation', () => {
      const { container } = render(
        <Description orientation="vertical">
          <Description.Item orientation="horizontal">
            <Description.Label>Seat</Description.Label>
            <Description.Value>14A</Description.Value>
          </Description.Item>
          <Description.Item>
            <Description.Label>Class</Description.Label>
            <Description.Value>Business</Description.Value>
          </Description.Item>
        </Description>,
      );

      const [first, second] = container.querySelectorAll('.tk-description-item');
      expect(first).toHaveAttribute('data-orientation', 'horizontal');
      expect(second).toHaveAttribute('data-orientation', 'vertical');
    });

    it('renders the default separator after the label, hidden from assistive tech', () => {
      renderDescription();

      const separator = screen.getByText('Flight').querySelector('[data-slot="separator"]');
      expect(separator).toHaveClass('tk-description-label-separator');
      expect(separator).toHaveAttribute('aria-hidden', 'true');
      expect(separator).toHaveTextContent(':');
      expect(screen.getByText('Flight').lastElementChild).toBe(separator);
    });

    it('renders a custom separator and drops it for an empty string', () => {
      const { unmount } = renderDescription({ separator: ' —' });
      expect(screen.getByText('Flight').querySelector('[data-slot="separator"]')).toHaveTextContent('—');
      unmount();

      renderDescription({ separator: '' });
      expect(screen.getByText('Flight').querySelector('[data-slot="separator"]')).not.toBeInTheDocument();
    });

    it('renders the leading icon only when one is passed', () => {
      renderDescription();

      const icon = screen.getByText('Gate').querySelector('[data-slot="icon"]');
      expect(icon).toHaveClass('tk-description-label-icon');
      expect(icon).toHaveAttribute('aria-hidden', 'true');
      expect(icon).toContainElement(screen.getByTestId('icon'));
      expect(screen.getByText('Gate').firstElementChild).toBe(icon);

      expect(screen.getByText('Flight').querySelector('[data-slot="icon"]')).not.toBeInTheDocument();
    });

    it('renders arbitrary content in the value', () => {
      render(
        <Description>
          <Description.Item>
            <Description.Label>PNR</Description.Label>
            <Description.Value>
              ABC123 <button type="button">Copy</button>
            </Description.Value>
          </Description.Item>
        </Description>,
      );

      expect(screen.getByText(/ABC123/)).toContainElement(screen.getByRole('button', { name: 'Copy' }));
    });
  });

  describe('polymorphism', () => {
    it('renders the root and parts as other elements via `as`', () => {
      const { container } = render(
        <Description as="div">
          <Description.Item as="section">
            <Description.Label as="span">Term</Description.Label>
            <Description.Value as="p">Definition</Description.Value>
          </Description.Item>
        </Description>,
      );

      expect(container.querySelector('dl')).not.toBeInTheDocument();
      expect(container.querySelector('.tk-description')!.tagName).toBe('DIV');
      expect(container.querySelector('.tk-description-item')!.tagName).toBe('SECTION');
      expect(screen.getByText('Term').tagName).toBe('SPAN');
      expect(screen.getByText('Definition').tagName).toBe('P');
    });

    it('forwards refs to the rendered elements', () => {
      let rootNode: HTMLDListElement | null = null;
      let itemNode: HTMLDivElement | null = null;
      let labelNode: HTMLElement | null = null;
      let valueNode: HTMLElement | null = null;
      const { container } = render(
        <Description ref={node => void (rootNode = node)}>
          <Description.Item ref={node => void (itemNode = node)}>
            <Description.Label ref={node => void (labelNode = node)}>Term</Description.Label>
            <Description.Value ref={node => void (valueNode = node)}>Definition</Description.Value>
          </Description.Item>
        </Description>,
      );

      expect(rootNode).toBe(container.querySelector('dl'));
      expect(itemNode).toBe(container.querySelector('.tk-description-item'));
      expect(labelNode).toBe(screen.getByText('Term'));
      expect(valueNode).toBe(screen.getByText('Definition'));
    });
  });

  describe('customization', () => {
    it('applies theme default props, with instance props winning', () => {
      const { container } = render(
        <TakeoffSparProvider components={{ Description: { defaultProps: { type: 'aligned', columns: 2, separator: '=' } } }}>
          <Description columns={3}>
            <Description.Item>
              <Description.Label>Term</Description.Label>
              <Description.Value>Definition</Description.Value>
            </Description.Item>
          </Description>
        </TakeoffSparProvider>,
      );

      const list = container.querySelector('dl')!;
      expect(list).toHaveAttribute('data-type', 'aligned');
      expect(list).toHaveAttribute('data-columns', '3');
      expect(screen.getByText('Term').querySelector('[data-slot="separator"]')).toHaveTextContent('=');
    });

    it('applies item theme defaults over the root orientation', () => {
      const { container } = render(
        <TakeoffSparProvider components={{ DescriptionItem: { defaultProps: { orientation: 'vertical' } } }}>
          <Description>
            <Description.Item>
              <Description.Label>Term</Description.Label>
              <Description.Value>Definition</Description.Value>
            </Description.Item>
          </Description>
        </TakeoffSparProvider>,
      );

      expect(container.querySelector('.tk-description-item')).toHaveAttribute('data-orientation', 'vertical');
    });

    it('merges theme and instance classNames and slotProps on the label slots', () => {
      render(
        <TakeoffSparProvider
          components={{
            DescriptionLabel: {
              classNames: { root: 'theme-label', icon: 'theme-icon' },
              slotProps: { separator: { title: 'theme-separator' }, icon: { id: 'theme-icon' } },
            },
          }}
        >
          <Description>
            <Description.Item>
              <Description.Label icon={<svg />} className="instance-label" classNames={{ separator: 'instance-separator' }} slotProps={{ icon: { id: 'instance-icon' } }}>
                Term
              </Description.Label>
              <Description.Value>Definition</Description.Value>
            </Description.Item>
          </Description>
        </TakeoffSparProvider>,
      );

      const label = screen.getByText('Term');
      expect(label).toHaveClass('tk-description-label', 'theme-label', 'instance-label');

      const icon = label.querySelector('[data-slot="icon"]');
      expect(icon).toHaveClass('tk-description-label-icon', 'theme-icon');
      expect(icon).toHaveAttribute('id', 'instance-icon');

      const separator = label.querySelector('[data-slot="separator"]');
      expect(separator).toHaveClass('tk-description-label-separator', 'instance-separator');
      expect(separator).toHaveAttribute('title', 'theme-separator');
    });

    it('merges classNames and slotProps on the root, item and value', () => {
      const { container } = render(
        <TakeoffSparProvider components={{ DescriptionValue: { classNames: { root: 'theme-value' } } }}>
          <Description classNames={{ root: 'root-class' }} slotProps={{ root: { title: 'root-title' } }}>
            <Description.Item classNames={{ root: 'item-class' }} slotProps={{ root: { title: 'item-title' } }}>
              <Description.Label>Term</Description.Label>
              <Description.Value slotProps={{ root: { title: 'value-title' } }}>Definition</Description.Value>
            </Description.Item>
          </Description>
        </TakeoffSparProvider>,
      );

      const list = container.querySelector('dl')!;
      expect(list).toHaveClass('tk-description', 'root-class');
      expect(list).toHaveAttribute('title', 'root-title');

      const item = container.querySelector('.tk-description-item')!;
      expect(item).toHaveClass('item-class');
      expect(item).toHaveAttribute('title', 'item-title');

      const value = screen.getByText('Definition');
      expect(value).toHaveClass('tk-description-value', 'theme-value');
      expect(value).toHaveAttribute('title', 'value-title');
    });

    it('keeps the variant data attributes over consumer slotProps', () => {
      const { container } = render(
        <Description type="aligned" slotProps={{ root: { 'data-type': 'unaligned' } as Record<string, string> }}>
          <Description.Item>
            <Description.Label>Term</Description.Label>
            <Description.Value>Definition</Description.Value>
          </Description.Item>
        </Description>,
      );

      expect(container.querySelector('dl')).toHaveAttribute('data-type', 'aligned');
    });
  });

  describe('context boundaries', () => {
    it('throws when Description.Item renders outside Description', () => {
      expect(() => render(<Description.Item />)).toThrow();
    });

    it('throws when Description.Label or Description.Value renders outside Description.Item', () => {
      expect(() =>
        render(
          <Description>
            <Description.Label>Term</Description.Label>
          </Description>,
        ),
      ).toThrow();
      expect(() =>
        render(
          <Description>
            <Description.Value>Definition</Description.Value>
          </Description>,
        ),
      ).toThrow();
    });
  });

  describe('accessibility', () => {
    it('has no axe violations', async () => {
      const { container } = renderDescription({ type: 'aligned', columns: 2 });
      expect(await axe(container)).toHaveNoViolations();
    });

    it('has no axe violations with vertical items', async () => {
      const { container } = renderDescription({ orientation: 'vertical' });
      expect(await axe(container)).toHaveNoViolations();
    });
  });
});
