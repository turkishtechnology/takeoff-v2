import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { Field, FieldLabel, FieldDescription } from '../../Field';
import { Slider, useSliderContext } from '../index';
import type { SliderProps } from '../types';
import { closestThumbIndex, normalizeValues, resolveBounds, snap, thumbBounds, valueFromPointer, withThumbSwapped } from '../utils';

const Thumbs = () => {
  const { values } = useSliderContext();
  return (
    <>
      {values.map((_, index) => (
        <Slider.Thumb key={index} index={index} />
      ))}
    </>
  );
};

const Example = (props: Partial<SliderProps>) => (
  <Slider aria-label="Volume" {...props}>
    <Slider.Track data-testid="track">
      <Thumbs />
    </Slider.Track>
  </Slider>
);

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

const rect = { left: 0, width: 200, top: 0, height: 200, bottom: 200, right: 200, x: 0, y: 0, toJSON() {} } as DOMRect;
const mockTrack = () => {
  screen.getByTestId('track').getBoundingClientRect = () => rect;
};

describe('Slider utils', () => {
  it('resolves bounds with fallbacks', () => {
    expect(resolveBounds()).toEqual({ min: 0, max: 100, step: 1 });
    expect(resolveBounds(10, 5, -1)).toEqual({ min: 10, max: 110, step: 1 });
    expect(resolveBounds(Number.NaN, Infinity, 0)).toEqual({ min: 0, max: 100, step: 1 });
  });

  it('snaps without float dust', () => {
    const bounds = { min: 0, max: 1, step: 0.1 };
    expect(snap(0.30000000000000004, bounds)).toBe(0.3);
    expect(snap(Number.NaN, bounds)).toBe(0);
    expect(snap(5, bounds)).toBe(1);
    expect(snap(0.5, { min: 0, max: 1, step: 1e-7 })).toBe(0.5);
  });

  it('normalizes single and range values', () => {
    const bounds = resolveBounds();
    expect(normalizeValues(undefined, false, bounds)).toEqual([0]);
    expect(normalizeValues([7, 9], false, bounds)).toEqual([7]);
    expect(normalizeValues(undefined, true, bounds)).toEqual([0, 100]);
    expect(normalizeValues([60, 20, 200], true, bounds)).toEqual([20, 60, 100]);
  });

  it('maps pointer coordinates on both axes', () => {
    const bounds = resolveBounds();
    expect(valueFromPointer(rect, 50, bounds, 'horizontal')).toBe(25);
    expect(valueFromPointer(rect, 50, bounds, 'vertical')).toBe(75);
    expect(valueFromPointer({ ...rect, width: 0, height: 0 }, 50, bounds, 'horizontal')).toBe(0);
    expect(valueFromPointer({ ...rect, width: 0, height: 0 }, 50, bounds, 'vertical')).toBe(0);
  });

  it('picks the closest movable thumb', () => {
    expect(closestThumbIndex([10, 10], 5)).toBe(1);
    expect(closestThumbIndex([10, 90], 20, [true, false])).toBe(1);
    expect(closestThumbIndex([10, 90], 20, [true, true])).toBe(0);
  });

  it('bounds thumbs by neighbours and the gap', () => {
    const bounds = resolveBounds();
    expect(thumbBounds([20, 40], 0, bounds, 5)).toEqual({ min: 0, max: 35 });
    expect(thumbBounds([20, 25, 30], 1, bounds, 10)).toEqual({ min: 20, max: 30 });
  });

  it('swaps on crossing unless a gap or disabled neighbour blocks it', () => {
    const bounds = resolveBounds();
    expect(withThumbSwapped([20, 40], 0, 60, bounds)).toEqual({ values: [40, 60], index: 1 });
    expect(withThumbSwapped([20, 40], 1, 10, bounds)).toEqual({ values: [10, 20], index: 0 });
    expect(withThumbSwapped([20, 40], 0, 60, bounds, 5)).toEqual({ values: [35, 40], index: 0 });
    expect(withThumbSwapped([20, 40], 0, 60, bounds, 0, [false, true])).toEqual({ values: [40, 40], index: 0 });
  });
});

describe('Slider', () => {
  it('renders a slider thumb named by the root and adds no data attributes', () => {
    const { container } = render(<Example defaultValue={30} />);
    const thumb = screen.getByRole('slider', { name: 'Volume' });
    expect(thumb).toHaveAttribute('aria-valuenow', '30');
    expect(thumb).toHaveAttribute('aria-valuemin', '0');
    expect(thumb).toHaveAttribute('aria-valuemax', '100');
    expect(thumb).toHaveAttribute('aria-orientation', 'horizontal');
    expect(thumb).not.toHaveAttribute('aria-valuetext');
    expect(container.firstElementChild).not.toHaveAttribute('aria-label');
    expect(container.innerHTML).not.toMatch(/data-(?!testid)/);
  });

  it('moves with the keyboard and reports settled changes', () => {
    const onValueChange = jest.fn();
    const onValueChangeEnd = jest.fn();
    render(<Example defaultValue={50} step={5} formatValue={v => `${v}%`} onValueChange={onValueChange} onValueChangeEnd={onValueChangeEnd} />);
    const thumb = screen.getByRole('slider');
    fireEvent.keyDown(thumb, { key: 'ArrowRight' });
    expect(thumb).toHaveAttribute('aria-valuenow', '55');
    expect(thumb).toHaveAttribute('aria-valuetext', '55%');
    fireEvent.keyDown(thumb, { key: 'PageDown' });
    expect(thumb).toHaveAttribute('aria-valuenow', '5');
    fireEvent.keyDown(thumb, { key: 'End' });
    fireEvent.keyDown(thumb, { key: 'ArrowUp' });
    fireEvent.keyDown(thumb, { key: 'Home' });
    fireEvent.keyDown(thumb, { key: 'ArrowDown' });
    fireEvent.keyDown(thumb, { key: 'PageUp' });
    fireEvent.keyDown(thumb, { key: 'x' });
    expect(thumb).toHaveAttribute('aria-valuenow', '50');
    expect(onValueChange.mock.calls.map(([v]) => v)).toEqual([55, 5, 100, 0, 50]);
    expect(onValueChangeEnd).toHaveBeenCalledTimes(5);
  });

  it('honours a consumer keydown that prevents the default', () => {
    render(
      <Slider aria-label="v" defaultValue={10}>
        <Slider.Track>
          <Slider.Thumb onKeyDown={event => event.preventDefault()} />
        </Slider.Track>
      </Slider>,
    );
    fireEvent.keyDown(screen.getByRole('slider'), { key: 'ArrowRight' });
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow', '10');
  });

  it('keeps a controlled value until the parent updates it', () => {
    const onValueChange = jest.fn();
    const { rerender } = render(<Example value={20} onValueChange={onValueChange} />);
    fireEvent.keyDown(screen.getByRole('slider'), { key: 'ArrowRight' });
    expect(onValueChange).toHaveBeenCalledWith(21);
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow', '20');
    rerender(<Example value={undefined} onValueChange={onValueChange} />);
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow', '0');
  });

  it('seeks on a track press, drags, and settles once', () => {
    const onValueChange = jest.fn();
    const onValueChangeEnd = jest.fn();
    render(<Example defaultValue={10} onValueChange={onValueChange} onValueChangeEnd={onValueChangeEnd} />);
    mockTrack();
    fireEvent.pointerDown(screen.getByTestId('track'), { button: 0, clientX: 100, pointerId: 1 });
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow', '50');
    expect(screen.getByRole('slider')).toHaveFocus();
    fireEvent.pointerMove(document, { clientX: 150, buttons: 1, pointerId: 2 });
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow', '50');
    fireEvent.pointerMove(document, { clientX: 150, buttons: 1, pointerId: 1 });
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow', '75');
    fireEvent.pointerUp(document, { pointerId: 2 });
    expect(onValueChangeEnd).not.toHaveBeenCalled();
    fireEvent.pointerUp(document, { pointerId: 1 });
    expect(onValueChangeEnd).toHaveBeenCalledTimes(1);
    expect(onValueChangeEnd).toHaveBeenCalledWith(75);
  });

  it('grabs a thumb in place and settles a missed release', () => {
    const onValueChangeEnd = jest.fn();
    render(<Example defaultValue={10} onValueChangeEnd={onValueChangeEnd} />);
    mockTrack();
    fireEvent.pointerDown(screen.getByRole('slider'), { button: 0, clientX: 100, pointerId: 1 });
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow', '10');
    fireEvent.pointerMove(document, { clientX: 40, buttons: 1, pointerId: 1 });
    fireEvent.pointerMove(document, { clientX: 60, buttons: 0, pointerId: 1 });
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow', '20');
    expect(onValueChangeEnd).toHaveBeenCalledWith(20);
    fireEvent.pointerDown(screen.getByRole('slider'), { button: 2, clientX: 100, pointerId: 1 });
    fireEvent.pointerMove(document, { clientX: 100, buttons: 1, pointerId: 1 });
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow', '20');
  });

  it('emits the settle when unmounted mid-drag', () => {
    const onValueChangeEnd = jest.fn();
    const { unmount } = render(<Example defaultValue={0} onValueChangeEnd={onValueChangeEnd} />);
    mockTrack();
    fireEvent.pointerDown(screen.getByTestId('track'), { button: 0, clientX: 100, pointerId: 1 });
    unmount();
    expect(onValueChangeEnd).toHaveBeenCalledWith(50);
  });

  it('maps a vertical rail bottom to top', () => {
    render(<Example orientation="vertical" />);
    mockTrack();
    fireEvent.pointerDown(screen.getByTestId('track'), { button: 0, clientY: 50, pointerId: 1 });
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow', '75');
    expect(screen.getByRole('slider')).toHaveAttribute('aria-orientation', 'vertical');
  });

  it('runs a range: group role, names, crossing, bounds and form inputs', () => {
    const onValueChange = jest.fn();
    const { container } = render(<Example range defaultValue={[20, 40]} name="price" onValueChange={onValueChange} />);
    expect(container.firstElementChild).toHaveAttribute('role', 'group');
    expect(container.firstElementChild).toHaveAttribute('aria-label', 'Volume');
    const [low, high] = screen.getAllByRole('slider');
    expect(low).toHaveAccessibleName('Minimum');
    expect(high).toHaveAccessibleName('Maximum');
    expect(low).toHaveAttribute('aria-valuemax', '40');
    expect(high).toHaveAttribute('aria-valuemin', '20');
    fireEvent.keyDown(low!, { key: 'End' });
    expect(low).toHaveAttribute('aria-valuenow', '40');
    expect(container.querySelector('input[name="price-min"]')).toHaveValue('40');
    expect(container.querySelector('input[name="price-max"]')).toHaveValue('40');
    mockTrack();
    fireEvent.pointerDown(screen.getByTestId('track'), { button: 0, clientX: 180, pointerId: 1 });
    expect(onValueChange).toHaveBeenLastCalledWith([40, 90]);
    fireEvent.pointerMove(document, { clientX: 20, buttons: 1, pointerId: 1 });
    expect(onValueChange).toHaveBeenLastCalledWith([10, 40]);
    expect(screen.getAllByRole('slider')[0]).toHaveFocus();
    fireEvent.pointerUp(document, { pointerId: 1 });
  });

  it('names 3+ thumbs by position and submits numbered inputs', () => {
    const { container } = render(<Example range defaultValue={[10, 50, 90]} name="r" />);
    expect(screen.getAllByRole('slider').map(thumb => thumb.getAttribute('aria-label'))).toEqual(['Value 1', 'Value 2', 'Value 3']);
    expect(container.querySelectorAll('input[type="hidden"]')).toHaveLength(3);
    expect(container.querySelector('input[name="r-3"]')).toHaveValue('90');
  });

  it('keeps a gap and treats a disabled thumb as a wall', () => {
    render(
      <Slider range defaultValue={[20, 40]} minDistance={10}>
        <Slider.Track data-testid="track">
          <Slider.Thumb index={0} />
          <Slider.Thumb index={1} disabled />
        </Slider.Track>
      </Slider>,
    );
    const [low, high] = screen.getAllByRole('slider');
    expect(low).toHaveAttribute('aria-valuemax', '30');
    expect(high).toHaveAttribute('aria-disabled', 'true');
    expect(high).toHaveAttribute('tabindex', '-1');
    fireEvent.keyDown(high!, { key: 'ArrowRight' });
    expect(high).toHaveAttribute('aria-valuenow', '40');
    mockTrack();
    fireEvent.pointerDown(screen.getByTestId('track'), { button: 0, clientX: 100, pointerId: 1 });
    expect(low).toHaveAttribute('aria-valuenow', '30');
    fireEvent.pointerUp(document, { pointerId: 1 });
  });

  it('does nothing when disabled or read-only, and submits nothing when disabled', () => {
    const onValueChange = jest.fn();
    const { container, rerender } = render(<Example disabled name="v" onValueChange={onValueChange} />);
    expect(container.querySelector('input')).toBeNull();
    fireEvent.keyDown(screen.getByRole('slider'), { key: 'ArrowRight' });
    mockTrack();
    fireEvent.pointerDown(screen.getByTestId('track'), { button: 0, clientX: 100, pointerId: 1 });
    rerender(<Example readOnly name="v" onValueChange={onValueChange} />);
    expect(screen.getByRole('slider')).toHaveAttribute('aria-readonly', 'true');
    fireEvent.keyDown(screen.getByRole('slider'), { key: 'ArrowRight' });
    fireEvent.pointerDown(screen.getByRole('slider'), { button: 0, clientX: 100, pointerId: 1 });
    expect(onValueChange).not.toHaveBeenCalled();
    expect(container.querySelector('input[name="v"]')).toHaveValue('0');
  });

  it('inherits Field state, id, label and description', () => {
    render(
      <Field invalid required>
        <FieldLabel>Price</FieldLabel>
        <Slider>
          <Slider.Track>
            <Slider.Thumb />
          </Slider.Track>
        </Slider>
        <FieldDescription>Pick one</FieldDescription>
      </Field>,
    );
    const thumb = screen.getByRole('slider', { name: 'Price' });
    expect(thumb).toHaveAttribute('aria-invalid', 'true');
    expect(thumb).toHaveAttribute('aria-required', 'true');
    expect(thumb.id).not.toBe('');
  });

  it('lets thumb props override the defaults', () => {
    render(
      <Slider aria-labelledby="ext">
        <Slider.Track>
          <Slider.Thumb id="t" aria-label="Own" aria-describedby="d" />
        </Slider.Track>
      </Slider>,
    );
    const thumb = screen.getByRole('slider');
    expect(thumb).toHaveAttribute('id', 't');
    expect(thumb).toHaveAttribute('aria-label', 'Own');
    expect(thumb).toHaveAttribute('aria-labelledby', 'ext');
    expect(thumb).toHaveAttribute('aria-describedby', 'd');
  });

  it('forwards refs', () => {
    const trackRef = React.createRef<HTMLDivElement>();
    const thumbRef = React.createRef<HTMLSpanElement>();
    let callbackNode: HTMLElement | null = null;
    render(
      <Slider>
        <Slider.Track ref={trackRef}>
          <Slider.Thumb ref={thumbRef} />
        </Slider.Track>
        <Slider.Track ref={node => (callbackNode = node)} />
      </Slider>,
    );
    expect(trackRef.current).toBeInstanceOf(HTMLDivElement);
    expect(thumbRef.current).toHaveAttribute('role', 'slider');
    expect(callbackNode).toBeInstanceOf(HTMLDivElement);
  });

  it('re-normalizes against new bounds without committing', () => {
    const onValueChange = jest.fn();
    const { rerender } = render(<Example defaultValue={80} onValueChange={onValueChange} />);
    rerender(<Example defaultValue={80} max={50} onValueChange={onValueChange} />);
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow', '50');
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('throws outside a Slider', () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<Slider.Thumb />)).toThrow('Slider components must be used within a Slider');
    jest.restoreAllMocks();
  });

  it('ignores a track press with no track node measured', () => {
    const Probe = () => {
      const { valueFromPoint } = useSliderContext();
      return <span>{valueFromPoint(10)}</span>;
    };
    render(
      <Slider min={3}>
        <Probe />
      </Slider>,
    );
    expect(screen.getByText('3')).toBeInTheDocument();
    act(() => {});
  });
});
