import { fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { axe } from 'vitest-axe';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { TakeoffSparProvider } from '../../provider';
import { render, screen } from '../../test-utils';

import { Splitter, type SplitterPanelProps, type SplitterProps } from './index';

const Example = ({ first, second, ...props }: Partial<SplitterProps> & { first?: Partial<SplitterPanelProps>; second?: Partial<SplitterPanelProps> }) => (
  <Splitter data-testid="root" {...props}>
    <Splitter.Panel id="first" {...first}>
      First
    </Splitter.Panel>
    <Splitter.Handle data-testid="handle" />
    <Splitter.Panel id="second" {...second}>
      Second
    </Splitter.Panel>
  </Splitter>
);

beforeEach(() => {
  // Two 500px panels: 100px of pointer travel is 10%.
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({ width: 500, height: 250 } as DOMRect);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Splitter', () => {
  describe('rendering', () => {
    it('renders the anatomy with its classes, slots and default hooks', () => {
      const { container } = render(<Example />);
      const root = screen.getByTestId('root');
      expect(root).toHaveClass('tk-splitter');
      expect(root).toHaveAttribute('data-slot', 'root');
      expect(root).toHaveAttribute('data-type', 'basic');
      expect(root).toHaveAttribute('data-orientation', 'horizontal');

      for (const [className, slot] of [
        ['tk-splitter-panel', 'root'],
        ['tk-splitter-handle', 'root'],
        ['tk-splitter-handle-separator', 'separator'],
        ['tk-splitter-handle-thumb', 'thumb'],
      ]) {
        expect(container.querySelector(`.${className}`), className).toHaveAttribute('data-slot', slot);
      }

      const handle = screen.getByTestId('handle');
      expect(handle).toHaveAttribute('data-type', 'basic');
      expect(handle).toHaveAttribute('data-orientation', 'horizontal');
      expect(container.querySelector('.tk-splitter-handle-thumb')).toHaveAttribute('aria-hidden', 'true');
      expect(container.querySelector('#first')).toHaveStyle({ flex: '50 1 0px' });
      // No panel is collapsible, so no collapse buttons.
      expect(screen.queryAllByRole('button')).toHaveLength(0);
    });

    it('names the separator and reports the previous panel size', () => {
      render(<Example defaultSizes={[30, 70]} />);
      const separator = screen.getByRole('separator', { name: 'Resize panels' });
      expect(separator).toHaveClass('tk-splitter-handle-separator');
      expect(separator).toHaveAttribute('aria-valuenow', '30');
      expect(separator).toHaveAttribute('aria-controls', 'first');
      expect(separator).toHaveAttribute('aria-orientation', 'vertical');
    });

    it('emits the type and orientation hooks', () => {
      render(<Example type="divided" orientation="vertical" />);
      expect(screen.getByTestId('root')).toHaveAttribute('data-type', 'divided');
      expect(screen.getByTestId('root')).toHaveAttribute('data-orientation', 'vertical');
      expect(screen.getByTestId('handle')).toHaveAttribute('data-type', 'divided');
      expect(screen.getByTestId('handle')).toHaveAttribute('data-orientation', 'vertical');
      expect(screen.getByRole('separator')).toHaveAttribute('aria-orientation', 'horizontal');
    });

    it('keeps each nested splitter’s own type on its handles', () => {
      render(
        <Splitter type="divided">
          <Splitter.Panel>One</Splitter.Panel>
          <Splitter.Handle data-testid="outer" />
          <Splitter.Panel>
            <Splitter orientation="vertical">
              <Splitter.Panel>Two</Splitter.Panel>
              <Splitter.Handle data-testid="inner" />
              <Splitter.Panel>Three</Splitter.Panel>
            </Splitter>
          </Splitter.Panel>
        </Splitter>,
      );
      expect(screen.getByTestId('outer')).toHaveAttribute('data-type', 'divided');
      expect(screen.getByTestId('inner')).toHaveAttribute('data-type', 'basic');
      expect(screen.getByTestId('inner')).toHaveAttribute('data-orientation', 'vertical');
    });

    it('marks a disabled splitter and handle', () => {
      const { rerender } = render(<Example disabled />);
      expect(screen.getByTestId('root')).toHaveAttribute('data-disabled', '');
      expect(screen.getByRole('separator')).toHaveAttribute('aria-disabled', 'true');
      rerender(
        <Splitter>
          <Splitter.Panel>One</Splitter.Panel>
          <Splitter.Handle data-testid="handle" disabled />
          <Splitter.Panel>Two</Splitter.Panel>
        </Splitter>,
      );
      expect(screen.getByTestId('handle')).toHaveAttribute('data-disabled', '');
    });

    it('supports the as prop on every part', () => {
      render(
        <Splitter as="section" data-testid="root">
          <Splitter.Panel as="article">One</Splitter.Panel>
          <Splitter.Handle as="span" data-testid="handle" />
          <Splitter.Panel>Two</Splitter.Panel>
        </Splitter>,
      );
      expect(screen.getByTestId('root').tagName).toBe('SECTION');
      expect(screen.getByRole('article')).toHaveClass('tk-splitter-panel');
      expect(screen.getByTestId('handle').tagName).toBe('SPAN');
    });
  });

  describe('collapse buttons', () => {
    it('collapses and expands the previous panel, with chevrons and labels', async () => {
      const user = userEvent.setup();
      const onSizesChange = vi.fn();
      const { container } = render(<Example defaultSizes={[40, 60]} onSizesChange={onSizesChange} first={{ collapsible: true }} />);
      const collapse = screen.getByRole('button', { name: 'Collapse previous panel' });
      expect(collapse).toHaveClass('tk-splitter-handle-collapse-button');
      expect(collapse).toHaveAttribute('data-slot', 'collapse-button');
      expect(collapse).toHaveAttribute('data-direction', 'start');
      expect(collapse).toHaveAttribute('tabindex', '-1');
      expect(collapse.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
      await user.click(collapse);
      expect(onSizesChange).toHaveBeenLastCalledWith([0, 100]);
      expect(container.querySelector('#first')).toHaveAttribute('data-collapsed', '');
      await user.click(screen.getByRole('button', { name: 'Expand previous panel' }));
      expect(onSizesChange).toHaveBeenLastCalledWith([40, 60]);
    });

    it('collapses and expands the next panel', async () => {
      const user = userEvent.setup();
      const onSizesChange = vi.fn();
      render(<Example orientation="vertical" defaultSizes={[40, 60]} onSizesChange={onSizesChange} second={{ collapsible: true }} />);
      const collapse = screen.getByRole('button', { name: 'Collapse next panel' });
      expect(collapse).toHaveAttribute('data-direction', 'end');
      await user.click(collapse);
      expect(onSizesChange).toHaveBeenLastCalledWith([100, 0]);
      await user.click(screen.getByRole('button', { name: 'Expand next panel' }));
      expect(onSizesChange).toHaveBeenLastCalledWith([40, 60]);
    });

    it('disables the buttons with the splitter', () => {
      render(<Example disabled first={{ collapsible: true }} second={{ collapsible: true }} />);
      expect(screen.getByRole('button', { name: 'Collapse previous panel' })).toBeDisabled();
      expect(screen.getByRole('button', { name: 'Collapse next panel' })).toBeDisabled();
    });
  });

  describe('resizing', () => {
    it('resizes with the keyboard and the pointer, controlled', async () => {
      const user = userEvent.setup();
      const Controlled = () => {
        const [sizes, setSizes] = useState([50, 50]);
        return (
          <>
            <output>{sizes.join(',')}</output>
            <Splitter sizes={sizes} onSizesChange={setSizes}>
              <Splitter.Panel minSize={20}>One</Splitter.Panel>
              <Splitter.Handle />
              <Splitter.Panel>Two</Splitter.Panel>
            </Splitter>
          </>
        );
      };
      render(<Controlled />);
      const separator = screen.getByRole('separator');
      separator.focus();
      await user.keyboard('{ArrowRight}');
      expect(screen.getByRole('status')).toHaveTextContent('60,40');
      await user.keyboard('{Home}');
      expect(screen.getByRole('status')).toHaveTextContent('20,80');
      fireEvent.pointerDown(separator, { button: 0, clientX: 200 });
      expect(separator.parentElement).toHaveAttribute('data-dragging', '');
      fireEvent.pointerMove(separator, { clientX: 400 });
      fireEvent.pointerUp(separator);
      expect(screen.getByRole('status')).toHaveTextContent('40,60');
      expect(separator.parentElement).not.toHaveAttribute('data-dragging');
    });
  });

  describe('customization', () => {
    it('lands classNames and slotProps on the owner nodes', () => {
      const { container } = render(
        <Splitter classNames={{ root: 'custom-root' }} slotProps={{ root: { title: 'root' } }}>
          <Splitter.Panel classNames={{ root: 'custom-panel' }} collapsible>
            One
          </Splitter.Panel>
          <Splitter.Handle
            classNames={{ root: 'custom-handle', separator: 'custom-separator', thumb: 'custom-thumb', collapseButton: 'custom-button' }}
            slotProps={{ separator: { title: 'separator' }, thumb: { title: 'thumb' }, collapseButton: { title: 'button' } }}
          />
          <Splitter.Panel>Two</Splitter.Panel>
        </Splitter>,
      );
      expect(container.querySelector('.tk-splitter')).toHaveClass('custom-root');
      expect(container.querySelector('.tk-splitter')).toHaveAttribute('title', 'root');
      expect(container.querySelector('.tk-splitter-panel')).toHaveClass('custom-panel');
      expect(container.querySelector('.tk-splitter-handle')).toHaveClass('custom-handle');
      expect(screen.getByRole('separator')).toHaveClass('custom-separator');
      expect(screen.getByRole('separator')).toHaveAttribute('title', 'separator');
      expect(container.querySelector('.tk-splitter-handle-thumb')).toHaveClass('custom-thumb');
      expect(container.querySelector('.tk-splitter-handle-thumb')).toHaveAttribute('title', 'thumb');
      expect(screen.getByRole('button')).toHaveClass('custom-button');
      expect(screen.getByRole('button')).toHaveAttribute('title', 'button');
    });

    it('applies provider defaultProps, labels and part classNames', () => {
      render(
        <TakeoffSparProvider
          components={{
            Splitter: { defaultProps: { type: 'divided', labels: { handle: 'Drag to resize', collapsePrevious: 'Hide menu' } } },
            SplitterPanel: { classNames: { root: 'theme-panel' } },
            SplitterHandle: { classNames: { thumb: 'theme-thumb' } },
          }}
        >
          <Splitter data-testid="root" labels={{ collapseNext: 'Hide details' }}>
            <Splitter.Panel collapsible data-testid="panel">
              One
            </Splitter.Panel>
            <Splitter.Handle />
            <Splitter.Panel collapsible>Two</Splitter.Panel>
          </Splitter>
        </TakeoffSparProvider>,
      );
      expect(screen.getByTestId('root')).toHaveAttribute('data-type', 'divided');
      expect(screen.getByTestId('panel')).toHaveClass('theme-panel');
      expect(screen.getByRole('separator', { name: 'Drag to resize' }).firstElementChild).toHaveClass('theme-thumb');
      expect(screen.getByRole('button', { name: 'Hide menu' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Hide details' })).toBeInTheDocument();
    });

    it('keeps an explicit aria-label over labels.handle, and falls back on an empty one', () => {
      const { rerender } = render(
        <Splitter>
          <Splitter.Panel>One</Splitter.Panel>
          <Splitter.Handle aria-label="Resize navigation" />
          <Splitter.Panel>Two</Splitter.Panel>
        </Splitter>,
      );
      expect(screen.getByRole('separator', { name: 'Resize navigation' })).toBeInTheDocument();
      rerender(
        <Splitter>
          <Splitter.Panel>One</Splitter.Panel>
          <Splitter.Handle aria-label="" />
          <Splitter.Panel>Two</Splitter.Panel>
        </Splitter>,
      );
      expect(screen.getByRole('separator', { name: 'Resize panels' })).toBeInTheDocument();
    });

    it('throws when a part is used outside the root', () => {
      vi.spyOn(console, 'error').mockImplementation(() => {});
      expect(() => render(<Splitter.Panel />)).toThrow('Splitter.Panel must be used within SplitterProvider');
      expect(() => render(<Splitter.Handle />)).toThrow('Splitter.Handle must be used within SplitterProvider');
    });
  });

  describe('accessibility', () => {
    it('has no axe violations, expanded, collapsed and nested', async () => {
      const user = userEvent.setup();
      const { container } = render(
        <Splitter type="divided">
          <Splitter.Panel collapsible minSize={20}>
            Navigation
          </Splitter.Panel>
          <Splitter.Handle aria-label="Resize navigation" />
          <Splitter.Panel>
            <Splitter orientation="vertical">
              <Splitter.Panel>Editor</Splitter.Panel>
              <Splitter.Handle aria-label="Resize editor" />
              <Splitter.Panel collapsible>Console</Splitter.Panel>
            </Splitter>
          </Splitter.Panel>
        </Splitter>,
      );
      expect(await axe(container)).toHaveNoViolations();
      await user.click(screen.getByRole('button', { name: 'Collapse previous panel' }));
      expect(await axe(container)).toHaveNoViolations();
    });
  });
});
