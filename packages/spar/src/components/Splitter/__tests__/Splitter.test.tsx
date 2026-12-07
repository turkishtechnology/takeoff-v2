import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StrictMode, useState, type ComponentProps, type ReactNode } from 'react';
import { Splitter, SplitterCollapseTrigger, SplitterHandle, SplitterPanel, SplitterSeparator, useSplitterHandleContext } from '../index';
import type { SplitterPanelProps } from '../types';

type RootProps = ComponentProps<typeof Splitter>;

const Handle = ({ disabled, children }: { disabled?: boolean; children?: ReactNode }) => (
  <SplitterHandle data-testid="handle" disabled={disabled ?? false}>
    <SplitterSeparator aria-label="Resize" />
    <SplitterCollapseTrigger direction="start">{({ action }) => `start ${action}`}</SplitterCollapseTrigger>
    <SplitterCollapseTrigger direction="end">{({ action }) => `end ${action}`}</SplitterCollapseTrigger>
    {children}
  </SplitterHandle>
);

const renderSplitter = (props: Partial<RootProps> = {}, first: Partial<SplitterPanelProps> = {}, second: Partial<SplitterPanelProps> = {}) =>
  render(
    <Splitter data-testid="root" {...props}>
      <SplitterPanel id="first" data-testid="first" {...first}>
        First
      </SplitterPanel>
      <Handle />
      <SplitterPanel id="second" data-testid="second" {...second}>
        Second
      </SplitterPanel>
    </Splitter>,
  );

const separator = () => screen.getByRole('separator');
const flexGrow = (testId: string) => Number.parseFloat(screen.getByTestId(testId).style.flex);

// jsdom has no PointerEvent; a MouseEvent carrying a pointerId is enough here.
class TestPointerEvent extends MouseEvent {
  pointerId: number;
  constructor(type: string, init: PointerEventInit = {}) {
    super(type, init);
    this.pointerId = init.pointerId ?? 0;
  }
}

beforeAll(() => {
  if (!('PointerEvent' in window)) {
    Object.defineProperty(window, 'PointerEvent', { value: TestPointerEvent, configurable: true });
  }
});

let rect: jest.SpyInstance;

beforeEach(() => {
  // Two 500px panels: 100px of pointer travel is 10%.
  rect = jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({ width: 500, height: 250 } as DOMRect);
});

afterEach(() => {
  rect.mockRestore();
});

const drag = (from: number, to: number, axis: 'clientX' | 'clientY' = 'clientX') => {
  fireEvent.pointerDown(separator(), { pointerId: 1, button: 0, [axis]: from });
  fireEvent.pointerMove(separator(), { pointerId: 1, [axis]: to });
  fireEvent.pointerUp(separator(), { pointerId: 1, [axis]: to });
};

describe('Splitter', () => {
  describe('layout', () => {
    it('renders a flex row of panels sharing the space equally', () => {
      renderSplitter();
      const root = screen.getByTestId('root');
      expect(root).toHaveStyle({ display: 'flex', flexDirection: 'row' });
      expect(root).toHaveAttribute('data-orientation', 'horizontal');
      expect(screen.getByTestId('first').style.flex).toBe('50 1 0px');
      expect(screen.getByTestId('first')).toHaveStyle({ overflow: 'hidden' });
      expect(screen.getByTestId('handle')).toHaveAttribute('data-orientation', 'horizontal');
    });

    it('stacks the panels in a column when vertical', () => {
      renderSplitter({ orientation: 'vertical' });
      expect(screen.getByTestId('root')).toHaveStyle({ flexDirection: 'column' });
      expect(separator()).toHaveAttribute('aria-orientation', 'horizontal');
    });

    it('applies defaultSizes and lets consumer styles override the layout defaults', () => {
      renderSplitter({ defaultSizes: [30, 70], style: { display: 'grid' } }, { style: { overflow: 'auto', flex: 'none' } });
      expect(screen.getByTestId('root')).toHaveStyle({ display: 'grid' });
      expect(screen.getByTestId('first')).toHaveStyle({ overflow: 'auto' });
      // The size always wins over a consumer flex value.
      expect(screen.getByTestId('first').style.flex).toBe('30 1 0px');
      expect(screen.getByTestId('second').style.flex).toBe('70 1 0px');
    });

    it('supports the compound aliases and the as prop', () => {
      render(
        <Splitter.Root as="section" data-testid="root">
          <Splitter.Panel as="article">One</Splitter.Panel>
          <Splitter.Handle as="span" data-testid="handle">
            <Splitter.Separator as="span" />
            <Splitter.CollapseTrigger as="span" direction="end" data-testid="trigger" />
          </Splitter.Handle>
          <Splitter.Panel collapsible>Two</Splitter.Panel>
        </Splitter.Root>,
      );
      expect(screen.getByTestId('root').tagName).toBe('SECTION');
      expect(screen.getByRole('article')).toBeInTheDocument();
      expect(screen.getByTestId('handle').tagName).toBe('SPAN');
      expect(separator().tagName).toBe('SPAN');
      expect(screen.getByTestId('trigger').tagName).toBe('SPAN');
    });

    it('registers each panel once under StrictMode', () => {
      render(
        <StrictMode>
          <Splitter defaultSizes={[25, 75]}>
            <SplitterPanel data-testid="first">One</SplitterPanel>
            <Handle />
            <SplitterPanel>Two</SplitterPanel>
          </Splitter>
        </StrictMode>,
      );
      expect(flexGrow('first')).toBe(25);
    });

    it('generates panel ids when none are given', () => {
      render(
        <Splitter>
          <SplitterPanel data-testid="first">One</SplitterPanel>
          <Handle />
          <SplitterPanel>Two</SplitterPanel>
        </Splitter>,
      );
      const id = screen.getByTestId('first').id;
      expect(id).not.toBe('');
      expect(separator()).toHaveAttribute('aria-controls', id);
    });

    it('re-shares the space when a panel is added or removed', () => {
      const Dynamic = () => {
        const [three, setThree] = useState(false);
        return (
          <>
            <button type="button" onClick={() => setThree(value => !value)}>
              toggle
            </button>
            <Splitter>
              <SplitterPanel data-testid="first">One</SplitterPanel>
              <Handle />
              <SplitterPanel>Two</SplitterPanel>
              {three && <SplitterPanel>Three</SplitterPanel>}
            </Splitter>
          </>
        );
      };
      render(<Dynamic />);
      expect(flexGrow('first')).toBe(50);
      fireEvent.click(screen.getByRole('button', { name: 'toggle' }));
      expect(flexGrow('first')).toBeCloseTo(33.33, 1);
      fireEvent.click(screen.getByRole('button', { name: 'toggle' }));
      expect(flexGrow('first')).toBe(50);
    });

    it('orders panels by the document, not by mount order', () => {
      const Inserted = () => {
        const [middle, setMiddle] = useState(false);
        return (
          <>
            <button type="button" onClick={() => setMiddle(true)}>
              insert
            </button>
            <Splitter defaultSizes={[20, 30, 50]}>
              <SplitterPanel data-testid="a">A</SplitterPanel>
              {middle && <SplitterPanel data-testid="b">B</SplitterPanel>}
              <SplitterPanel data-testid="c">C</SplitterPanel>
            </Splitter>
          </>
        );
      };
      render(<Inserted />);
      fireEvent.click(screen.getByRole('button', { name: 'insert' }));
      expect(flexGrow('a')).toBe(20);
      expect(flexGrow('b')).toBe(30);
      expect(flexGrow('c')).toBe(50);
    });

    it('re-registers a panel whose limits change', async () => {
      const user = userEvent.setup();
      const { rerender } = renderSplitter({}, { minSize: 10 });
      separator().focus();
      await user.keyboard('{Home}');
      expect(separator()).toHaveAttribute('aria-valuenow', '10');
      rerender(
        <Splitter data-testid="root">
          <SplitterPanel id="first" data-testid="first" minSize={30}>
            First
          </SplitterPanel>
          <Handle />
          <SplitterPanel id="second" data-testid="second">
            Second
          </SplitterPanel>
        </Splitter>,
      );
      expect(separator()).toHaveAttribute('aria-valuemin', '30');
    });
  });

  describe('separator semantics', () => {
    it('exposes the window-splitter ARIA values for the previous panel', () => {
      renderSplitter({ defaultSizes: [30, 70] }, { minSize: 20 }, { minSize: 10 });
      const element = separator();
      expect(element).toHaveAttribute('tabindex', '0');
      expect(element).toHaveAttribute('aria-orientation', 'vertical');
      expect(element).toHaveAttribute('aria-valuenow', '30');
      expect(element).toHaveAttribute('aria-valuemin', '20');
      expect(element).toHaveAttribute('aria-valuemax', '90');
      expect(element).toHaveAttribute('aria-controls', 'first');
      expect(element).not.toHaveAttribute('aria-disabled');
    });

    it('reports 0 as the minimum when the previous panel can collapse', () => {
      renderSplitter({}, { minSize: 20, collapsible: true });
      expect(separator()).toHaveAttribute('aria-valuemin', '0');
    });

    it('is inert outside two panels', async () => {
      const user = userEvent.setup();
      render(
        <Splitter>
          <Handle />
          <SplitterPanel>Only</SplitterPanel>
        </Splitter>,
      );
      const element = separator();
      expect(element).not.toHaveAttribute('tabindex');
      expect(element).not.toHaveAttribute('aria-valuenow');
      expect(element).not.toHaveAttribute('aria-controls');
      element.focus();
      await user.keyboard('{ArrowRight}');
      expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });

    it('disables every handle from the root', () => {
      renderSplitter({ disabled: true }, { collapsible: true });
      expect(screen.getByTestId('root')).toHaveAttribute('data-disabled', '');
      expect(screen.getByTestId('handle')).toHaveAttribute('data-disabled', '');
      expect(separator()).toHaveAttribute('aria-disabled', 'true');
      expect(separator()).not.toHaveAttribute('tabindex');
      expect(screen.getByRole('button', { name: 'start collapse' })).toBeDisabled();
    });
  });

  describe('keyboard', () => {
    it('moves 10% with the arrow keys of its axis', async () => {
      const user = userEvent.setup();
      const onSizesChange = jest.fn();
      renderSplitter({ onSizesChange });
      separator().focus();
      await user.keyboard('{ArrowRight}');
      expect(onSizesChange).toHaveBeenLastCalledWith([60, 40]);
      await user.keyboard('{ArrowLeft}{ArrowLeft}');
      expect(onSizesChange).toHaveBeenLastCalledWith([40, 60]);
      await user.keyboard('{ArrowDown}{ArrowUp}');
      expect(onSizesChange).toHaveBeenCalledTimes(3);
    });

    it('uses Up / Down when vertical', async () => {
      const user = userEvent.setup();
      const onSizesChange = jest.fn();
      renderSplitter({ orientation: 'vertical', onSizesChange });
      separator().focus();
      await user.keyboard('{ArrowDown}');
      expect(onSizesChange).toHaveBeenLastCalledWith([60, 40]);
      await user.keyboard('{ArrowUp}{ArrowUp}');
      expect(onSizesChange).toHaveBeenLastCalledWith([40, 60]);
      await user.keyboard('{ArrowRight}');
      expect(onSizesChange).toHaveBeenCalledTimes(3);
    });

    it('flips the arrow keys in a right-to-left row', async () => {
      const user = userEvent.setup();
      const onSizesChange = jest.fn();
      render(
        <Splitter onSizesChange={onSizesChange}>
          <SplitterPanel>One</SplitterPanel>
          <SplitterHandle>
            <SplitterSeparator style={{ direction: 'rtl' }} />
          </SplitterHandle>
          <SplitterPanel>Two</SplitterPanel>
        </Splitter>,
      );
      separator().focus();
      await user.keyboard('{ArrowLeft}');
      expect(onSizesChange).toHaveBeenLastCalledWith([60, 40]);
    });

    it('moves to the limits with Home and End', async () => {
      const user = userEvent.setup();
      const onSizesChange = jest.fn();
      renderSplitter({ onSizesChange }, { minSize: 20 }, { minSize: 30 });
      separator().focus();
      await user.keyboard('{Home}');
      expect(onSizesChange).toHaveBeenLastCalledWith([20, 80]);
      // Already at the limit: no change, no callback.
      await user.keyboard('{Home}');
      expect(onSizesChange).toHaveBeenCalledTimes(1);
      await user.keyboard('{End}');
      expect(onSizesChange).toHaveBeenLastCalledWith([70, 30]);
    });

    it('collapses with Home / End and an arrow past the min size', async () => {
      const user = userEvent.setup();
      const onSizesChange = jest.fn();
      renderSplitter({ onSizesChange, defaultSizes: [25, 75] }, { minSize: 20, collapsible: true }, { minSize: 20, collapsible: true });
      separator().focus();
      await user.keyboard('{ArrowLeft}');
      expect(onSizesChange).toHaveBeenLastCalledWith([0, 100]);
      expect(screen.getByTestId('first')).toHaveAttribute('data-collapsed', '');
      await user.keyboard('{ArrowRight}');
      expect(onSizesChange).toHaveBeenLastCalledWith([20, 80]);
      expect(screen.getByTestId('first')).not.toHaveAttribute('data-collapsed');
      await user.keyboard('{End}');
      expect(onSizesChange).toHaveBeenLastCalledWith([100, 0]);
      expect(screen.getByTestId('second')).toHaveAttribute('data-collapsed', '');
      await user.keyboard('{Home}');
      expect(onSizesChange).toHaveBeenLastCalledWith([0, 100]);
    });

    it('toggles the previous collapsible panel with Enter, restoring its size', async () => {
      const user = userEvent.setup();
      const onSizesChange = jest.fn();
      renderSplitter({ onSizesChange, defaultSizes: [35, 65] }, { collapsible: true }, { collapsible: true });
      separator().focus();
      await user.keyboard('{Enter}');
      expect(onSizesChange).toHaveBeenLastCalledWith([0, 100]);
      await user.keyboard('{Enter}');
      expect(onSizesChange).toHaveBeenLastCalledWith([35, 65]);
    });

    it('toggles the next panel with Enter when only it is collapsible', async () => {
      const user = userEvent.setup();
      const onSizesChange = jest.fn();
      renderSplitter({ onSizesChange, defaultSizes: [35, 65] }, {}, { collapsible: true });
      separator().focus();
      await user.keyboard('{Enter}');
      expect(onSizesChange).toHaveBeenLastCalledWith([100, 0]);
      await user.keyboard('{Enter}');
      expect(onSizesChange).toHaveBeenLastCalledWith([35, 65]);
    });

    it('restores a never-sized panel to its min size, or half the pair', async () => {
      const user = userEvent.setup();
      const onSizesChange = jest.fn();
      const { unmount } = renderSplitter({ onSizesChange, sizes: [0, 100] }, { minSize: 15, collapsible: true });
      separator().focus();
      await user.keyboard('{Enter}');
      expect(onSizesChange).toHaveBeenLastCalledWith([15, 85]);
      unmount();
      renderSplitter({ onSizesChange, sizes: [100, 0] }, {}, { collapsible: true });
      separator().focus();
      await user.keyboard('{Enter}');
      expect(onSizesChange).toHaveBeenLastCalledWith([50, 50]);
    });

    it('ignores Enter and other keys without a collapsible neighbour', async () => {
      const user = userEvent.setup();
      const onSizesChange = jest.fn();
      const onKeyDown = jest.fn();
      render(
        <div onKeyDown={onKeyDown}>
          <Splitter onSizesChange={onSizesChange}>
            <SplitterPanel>One</SplitterPanel>
            <Handle />
            <SplitterPanel>Two</SplitterPanel>
          </Splitter>
        </div>,
      );
      separator().focus();
      await user.keyboard('{Enter}a');
      expect(onSizesChange).not.toHaveBeenCalled();
      expect(onKeyDown.mock.calls.every(([event]) => !event.defaultPrevented)).toBe(true);
    });

    it('runs the consumer onKeyDown first and honours preventDefault', async () => {
      const user = userEvent.setup();
      const onSizesChange = jest.fn();
      render(
        <Splitter onSizesChange={onSizesChange}>
          <SplitterPanel>One</SplitterPanel>
          <SplitterHandle>
            <SplitterSeparator onKeyDown={event => event.key === 'ArrowLeft' && event.preventDefault()} />
          </SplitterHandle>
          <SplitterPanel>Two</SplitterPanel>
        </Splitter>,
      );
      separator().focus();
      await user.keyboard('{ArrowLeft}');
      expect(onSizesChange).not.toHaveBeenCalled();
      await user.keyboard('{ArrowRight}');
      expect(onSizesChange).toHaveBeenCalledWith([60, 40]);
    });

    it('does nothing on a disabled handle', async () => {
      const user = userEvent.setup();
      const onSizesChange = jest.fn();
      render(
        <Splitter onSizesChange={onSizesChange}>
          <SplitterPanel>One</SplitterPanel>
          <Handle disabled />
          <SplitterPanel>Two</SplitterPanel>
        </Splitter>,
      );
      expect(screen.getByTestId('handle')).toHaveAttribute('data-disabled', '');
      separator().focus();
      await user.keyboard('{ArrowRight}{Enter}');
      expect(onSizesChange).not.toHaveBeenCalled();
    });
  });

  describe('pointer', () => {
    it('resizes while dragging and marks the handle', () => {
      const onSizesChange = jest.fn();
      renderSplitter({ onSizesChange });
      const element = separator();
      fireEvent.pointerDown(element, { pointerId: 1, button: 0, clientX: 500 });
      expect(element).toHaveFocus();
      expect(screen.getByTestId('handle')).toHaveAttribute('data-dragging', '');
      fireEvent.pointerMove(element, { pointerId: 1, clientX: 600 });
      expect(onSizesChange).toHaveBeenLastCalledWith([60, 40]);
      fireEvent.pointerMove(element, { pointerId: 1, clientX: 400 });
      expect(onSizesChange).toHaveBeenLastCalledWith([40, 60]);
      fireEvent.pointerUp(element, { pointerId: 1 });
      expect(screen.getByTestId('handle')).not.toHaveAttribute('data-dragging');
      fireEvent.pointerMove(element, { pointerId: 1, clientX: 900 });
      expect(onSizesChange).toHaveBeenCalledTimes(2);
    });

    it('captures the pointer when the browser supports it', () => {
      const setPointerCapture = jest.fn();
      renderSplitter();
      const element = separator();
      element.setPointerCapture = setPointerCapture;
      fireEvent.pointerDown(element, { pointerId: 7, button: 0, clientX: 0 });
      expect(setPointerCapture).toHaveBeenCalledWith(7);
    });

    it('drags along the vertical axis', () => {
      const onSizesChange = jest.fn();
      renderSplitter({ orientation: 'vertical', onSizesChange });
      // Two 250px panels: 50px is 10%.
      drag(250, 300, 'clientY');
      expect(onSizesChange).toHaveBeenLastCalledWith([60, 40]);
    });

    it('drags the other way in a right-to-left row', () => {
      const onSizesChange = jest.fn();
      render(
        <Splitter onSizesChange={onSizesChange}>
          <SplitterPanel>One</SplitterPanel>
          <SplitterHandle>
            <SplitterSeparator style={{ direction: 'rtl' }} />
          </SplitterHandle>
          <SplitterPanel>Two</SplitterPanel>
        </Splitter>,
      );
      drag(500, 400);
      expect(onSizesChange).toHaveBeenLastCalledWith([60, 40]);
    });

    it('collapses past half the min size and remembers the size for expanding', () => {
      const onSizesChange = jest.fn();
      renderSplitter({ onSizesChange, defaultSizes: [40, 60] }, { minSize: 20, collapsible: true });
      drag(400, 80);
      expect(onSizesChange).toHaveBeenLastCalledWith([0, 100]);
      fireEvent.click(screen.getByRole('button', { name: 'end expand' }));
      // Back to the size the panel had before the drag collapsed it.
      expect(onSizesChange).toHaveBeenLastCalledWith([40, 60]);
    });

    it('ends the drag on pointer cancel and lost capture', () => {
      renderSplitter();
      const element = separator();
      fireEvent.pointerDown(element, { pointerId: 1, button: 0, clientX: 0 });
      fireEvent.pointerCancel(element, { pointerId: 2 });
      expect(screen.getByTestId('handle')).toHaveAttribute('data-dragging', '');
      fireEvent.pointerCancel(element, { pointerId: 1 });
      expect(screen.getByTestId('handle')).not.toHaveAttribute('data-dragging');
      fireEvent.pointerDown(element, { pointerId: 1, button: 0, clientX: 0 });
      fireEvent.lostPointerCapture(element, { pointerId: 1 });
      expect(screen.getByTestId('handle')).not.toHaveAttribute('data-dragging');
    });

    it('ignores other pointers, other buttons and unmeasurable panels', () => {
      const onSizesChange = jest.fn();
      renderSplitter({ onSizesChange });
      const element = separator();
      fireEvent.pointerDown(element, { pointerId: 1, button: 2, clientX: 0 });
      expect(screen.getByTestId('handle')).not.toHaveAttribute('data-dragging');
      fireEvent.pointerDown(element, { pointerId: 1, button: 0, clientX: 0 });
      fireEvent.pointerMove(element, { pointerId: 2, clientX: 100 });
      expect(onSizesChange).not.toHaveBeenCalled();
      fireEvent.pointerUp(element, { pointerId: 1 });
      rect.mockReturnValue({ width: 0, height: 0 } as DOMRect);
      fireEvent.pointerDown(element, { pointerId: 1, button: 0, clientX: 0 });
      expect(screen.getByTestId('handle')).not.toHaveAttribute('data-dragging');
    });

    it('runs consumer pointer handlers first and honours preventDefault', () => {
      const onSizesChange = jest.fn();
      const handlers = { onPointerMove: jest.fn(), onPointerUp: jest.fn(), onPointerCancel: jest.fn(), onLostPointerCapture: jest.fn() };
      render(
        <Splitter onSizesChange={onSizesChange}>
          <SplitterPanel>One</SplitterPanel>
          <SplitterHandle data-testid="handle">
            <SplitterSeparator {...handlers} onPointerDown={event => event.shiftKey && event.preventDefault()} />
          </SplitterHandle>
          <SplitterPanel>Two</SplitterPanel>
        </Splitter>,
      );
      const element = separator();
      fireEvent.pointerDown(element, { pointerId: 1, button: 0, shiftKey: true });
      expect(screen.getByTestId('handle')).not.toHaveAttribute('data-dragging');
      fireEvent.pointerDown(element, { pointerId: 1, button: 0, clientX: 0 });
      fireEvent.pointerMove(element, { pointerId: 1, clientX: 100 });
      fireEvent.pointerUp(element, { pointerId: 1 });
      fireEvent.pointerCancel(element, { pointerId: 1 });
      fireEvent.lostPointerCapture(element, { pointerId: 1 });
      expect(onSizesChange).toHaveBeenCalledWith([60, 40]);
      Object.values(handlers).forEach(handler => expect(handler).toHaveBeenCalledTimes(1));
    });

    it('does not drag a disabled handle', () => {
      const onSizesChange = jest.fn();
      renderSplitter({ onSizesChange, disabled: true });
      drag(500, 600);
      expect(onSizesChange).not.toHaveBeenCalled();
    });
  });

  describe('collapse triggers', () => {
    it('renders only the triggers that have an action', () => {
      renderSplitter();
      expect(screen.queryAllByRole('button')).toHaveLength(0);
    });

    it('collapses the previous panel with start and expands it back with end', async () => {
      const user = userEvent.setup();
      const onSizesChange = jest.fn();
      renderSplitter({ onSizesChange, defaultSizes: [40, 60] }, { collapsible: true });
      expect(screen.queryByRole('button', { name: /^end/ })).not.toBeInTheDocument();
      const start = screen.getByRole('button', { name: 'start collapse' });
      expect(start).toHaveAttribute('tabindex', '-1');
      expect(start).toHaveAttribute('data-direction', 'start');
      expect(start).toHaveAttribute('data-action', 'collapse');
      await user.click(start);
      expect(onSizesChange).toHaveBeenLastCalledWith([0, 100]);
      expect(screen.queryByRole('button', { name: /^start/ })).not.toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: 'end expand' }));
      expect(onSizesChange).toHaveBeenLastCalledWith([40, 60]);
    });

    it('collapses the next panel with end and expands it back with start', async () => {
      const user = userEvent.setup();
      const onSizesChange = jest.fn();
      renderSplitter({ onSizesChange, defaultSizes: [40, 60] }, {}, { collapsible: true });
      await user.click(screen.getByRole('button', { name: 'end collapse' }));
      expect(onSizesChange).toHaveBeenLastCalledWith([100, 0]);
      await user.click(screen.getByRole('button', { name: 'start expand' }));
      expect(onSizesChange).toHaveBeenLastCalledWith([40, 60]);
    });

    it('works in controlled mode', async () => {
      const user = userEvent.setup();
      const Controlled = () => {
        const [sizes, setSizes] = useState([30, 70]);
        return (
          <>
            <output>{sizes.join(',')}</output>
            <Splitter sizes={sizes} onSizesChange={setSizes}>
              <SplitterPanel collapsible>One</SplitterPanel>
              <Handle />
              <SplitterPanel collapsible>Two</SplitterPanel>
            </Splitter>
          </>
        );
      };
      render(<Controlled />);
      await user.click(screen.getByRole('button', { name: 'start collapse' }));
      expect(screen.getByRole('status')).toHaveTextContent('0,100');
      await user.click(screen.getByRole('button', { name: 'end expand' }));
      expect(screen.getByRole('status')).toHaveTextContent('30,70');
    });

    it('does not change sizes the consumer controls without updating them', () => {
      render(
        <Splitter sizes={[30, 70]}>
          <SplitterPanel data-testid="first">One</SplitterPanel>
          <Handle />
          <SplitterPanel>Two</SplitterPanel>
        </Splitter>,
      );
      drag(500, 600);
      expect(flexGrow('first')).toBe(30);
    });

    it('runs the consumer onClick first and honours preventDefault', async () => {
      const user = userEvent.setup();
      const onSizesChange = jest.fn();
      render(
        <Splitter onSizesChange={onSizesChange}>
          <SplitterPanel collapsible>One</SplitterPanel>
          <SplitterHandle>
            <SplitterSeparator />
            <SplitterCollapseTrigger direction="start" onClick={event => event.preventDefault()}>
              collapse
            </SplitterCollapseTrigger>
          </SplitterHandle>
          <SplitterPanel>Two</SplitterPanel>
        </Splitter>,
      );
      await user.click(screen.getByRole('button', { name: 'collapse' }));
      expect(onSizesChange).not.toHaveBeenCalled();
    });

    it('exposes the handle state through useSplitterHandleContext', () => {
      const Probe = () => {
        const { index, getCollapseAction, collapse } = useSplitterHandleContext();
        return (
          <button type="button" onClick={() => collapse('end')}>
            {`${index} ${getCollapseAction('start')} ${getCollapseAction('end')}`}
          </button>
        );
      };
      const onSizesChange = jest.fn();
      render(
        <Splitter onSizesChange={onSizesChange} disabled>
          <SplitterPanel collapsible>One</SplitterPanel>
          <SplitterHandle>
            <Probe />
          </SplitterHandle>
          <SplitterPanel>Two</SplitterPanel>
        </Splitter>,
      );
      const probe = screen.getByRole('button', { name: '0 collapse null' });
      act(() => probe.click());
      // A disabled handle ignores the action.
      expect(onSizesChange).not.toHaveBeenCalled();
    });

    it('has no action outside two panels', () => {
      const Probe = () => {
        const { getCollapseAction } = useSplitterHandleContext();
        return <span>{String(getCollapseAction('start'))}</span>;
      };
      render(
        <Splitter>
          <SplitterPanel collapsible>One</SplitterPanel>
          <SplitterHandle>
            <Probe />
          </SplitterHandle>
        </Splitter>,
      );
      expect(screen.getByText('null')).toBeInTheDocument();
    });
  });

  describe('context boundaries', () => {
    it('throws outside a Splitter or a SplitterHandle', () => {
      const error = jest.spyOn(console, 'error').mockImplementation(() => {});
      expect(() => render(<SplitterPanel />)).toThrow('Splitter components must be used within a Splitter');
      expect(() =>
        render(
          <Splitter>
            <SplitterSeparator />
          </Splitter>,
        ),
      ).toThrow('must be used within a SplitterHandle');
      error.mockRestore();
    });
  });
});
