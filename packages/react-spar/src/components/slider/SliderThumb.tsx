import { useState, type CSSProperties, type FocusEvent } from 'react';
import { SliderThumb as SparSliderThumb } from '@turkish-technology/spar';

import { useSlots, composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { SliderThumbBase } from './base';
import { useSliderContext } from './context';
import { formatValueText, offsetStyle, toPercent } from './helpers';
import type { SliderThumbProps } from './types';

export const SliderThumb = (props: SliderThumbProps) => {
  const theme = useComponentTheme('SliderThumb');
  const slot = useSlots(SliderThumbBase, theme, props);
  const { values, bounds, range, orientation, disabled, draggingIndex, formatValue } = useSliderContext('Slider.Thumb');

  const [isFocused, setIsFocused] = useState(false);

  const { rootAttrs, rest } = composeRootAttrs(SliderThumbBase, props, theme);
  const { index = 0, disabled: ownDisabled, children, ref, style, onKeyDown, onPointerDown, onFocus, onBlur, ...nativeProps } = rest;

  const value = values[index] ?? bounds.min;
  const isDragging = draggingIndex === index;
  // Spar owns the handle's behavior: keyboard, pointer grab, the ARIA value
  // surface and the Field wiring. The wrapper only needs the effective
  // disabled state for its per-thumb data-* hook.
  const isDisabled = disabled || Boolean(ownDisabled);

  // Canonical attrs for the DEFAULT bubble node (`data-slot="tooltip"` +
  // `tk-slider-tooltip`). A render-function child composes its own overlay, so
  // `classNames` / `slotProps.tooltip` apply solely to this default bubble.
  const tooltipAttrs = slot('tooltip');

  // The bubble's pointer. A real element (not the old `::after`) so its
  // size/colour can be overridden through `classNames.arrow` / `slotProps.arrow`
  // — the recipe draws a CSS triangle off `--tk-slider-arrow-*` custom props.
  const arrowAttrs = slot('arrow');

  // The bubble always shows text; Spar sets `aria-valuetext` only when there
  // is a formatter.
  const formattedText = formatValueText(value, formatValue);
  const { style: slotStyle, ...slotAttrs } = rootAttrs as Record<string, unknown> & { style?: CSSProperties };

  // The value bubble's content. Consumer `children` replace it — a plain node
  // for static content, or a function for content that reads this thumb's
  // value / interaction state. Either way the handle and the bubble chrome are
  // preserved; children swap only what the bubble shows.
  const bubbleContent =
    children === undefined ? formattedText : typeof children === 'function' ? children({ value, formatted: formattedText, index, isDragging, isFocused }) : children;

  // A CSS-positioned value bubble parented to the handle. Deliberately NOT the
  // Tooltip component: a floating overlay observes the moving,
  // continuously-resizing bubble with a ResizeObserver, which both lags behind
  // the drag and trips the browser's benign "ResizeObserver loop" warning. A
  // CSS bubble anchored to the thumb has neither problem.
  //
  // The bubble is `aria-hidden` because the value is announced once, through
  // the thumb's aria-valuenow / aria-valuetext; the recipe reveals it on
  // data-dragging / data-focus.
  return (
    <SparSliderThumb
      {...nativeProps}
      {...(slotAttrs as Record<string, unknown>)}
      // Spar resolves these from the consumer's own props only, as before:
      // slotProps cannot rename the handle or detach it from the Field.
      aria-label={nativeProps['aria-label']}
      aria-labelledby={nativeProps['aria-labelledby']}
      aria-describedby={nativeProps['aria-describedby']}
      id={nativeProps.id}
      index={index}
      disabled={ownDisabled}
      // Only the outer handles carry the min/max vocabulary — a middle handle
      // of a 3+ thumb range is neither, so it gets no attribute.
      data-thumb={range ? (index === 0 ? 'min' : index === values.length - 1 ? 'max' : undefined) : undefined}
      data-dragging={isDragging ? '' : undefined}
      data-focus={isFocused ? '' : undefined}
      // Per-thumb disabled hook — the recipe mutes just this handle even when
      // the rest of the slider stays interactive.
      data-disabled={isDisabled ? '' : undefined}
      onKeyDown={onKeyDown}
      onPointerDown={onPointerDown}
      onFocus={(event: FocusEvent<HTMLSpanElement>) => {
        onFocus?.(event);
        setIsFocused(true);
      }}
      onBlur={(event: FocusEvent<HTMLSpanElement>) => {
        onBlur?.(event);
        setIsFocused(false);
      }}
      // The handle position is a continuous value, written inline rather than
      // as a data-* hook.
      style={{ ...style, ...slotStyle, ...offsetStyle(toPercent(value, bounds), orientation) }}
      ref={ref}
    >
      <span {...tooltipAttrs} aria-hidden="true">
        {bubbleContent}
        <span {...arrowAttrs} aria-hidden="true" />
      </span>
    </SparSliderThumb>
  );
};

SliderThumb.displayName = 'Slider.Thumb';
