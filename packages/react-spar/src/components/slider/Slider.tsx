import type { ElementType, ReactNode } from 'react';
import { Slider as SparSlider, useOptionalFieldContext, useSliderContext as useSparSliderContext } from '@turkish-technology/spar';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';
import { isDevelopment } from '../../utils';

import { SliderBase } from './base';
import { SliderProvider } from './context';
import { DEFAULT_MIN_DISTANCE, DEFAULT_ORIENTATION, DEFAULT_SIZE, DEFAULT_TOOLTIP, DEFAULT_TRACK, DEFAULT_VARIANT } from './defaults';
import { resolveBounds } from './helpers';
import { SliderTrack } from './SliderTrack';
import type { SliderOwnProps, SliderProps, SliderValue } from './types';

// Dev-only: dedupes the inverted-range warning by a *stable* key (not the
// interpolated message) so a slider whose bounds are re-derived every render
// neither floods the console nor grows this set with each distinct config.
const warnedRanges = new Set<string>();

// Test-only: the dedup set is module-level, so without a reset one suite's
// cases leak into the next (a later render with the same warning would silently
// no-op). Cleared in the test `beforeEach`; not re-exported from the barrel.
export const resetSliderDevWarnings = (): void => warnedRanges.clear();

// The public props are a discriminated union (`range` decides whether the
// value is a number or a tuple), which is the right surface for consumers but
// awkward to destructure — a union of callbacks has no callable signature.
// The root narrows to this internal shape once, then re-widens on commit
// through `toCommittedValue`.
type SliderResolvedProps = Omit<SliderOwnProps, 'classNames' | 'slotProps'> & {
  range?: boolean;
  value?: SliderValue;
  defaultValue?: SliderValue;
  onValueChange?: (value: SliderValue) => void;
  onValueChangeEnd?: (value: SliderValue) => void;
  as?: ElementType;
  ref?: React.Ref<Element>;
  children?: ReactNode;
};

export const Slider = <T extends ElementType = 'div'>(props: SliderProps<T>) => {
  const theme = useComponentTheme('Slider');
  // Composing inside a Field wires the accessible name and the shared control
  // state for free: direct props still win over the inherited values.
  const field = useOptionalFieldContext();

  const { rootAttrs, rest } = composeRootAttrs(SliderBase, props as SliderProps<'div'>, theme, {
    stateAttrs: merged => {
      const {
        size = DEFAULT_SIZE,
        variant = DEFAULT_VARIANT,
        orientation = DEFAULT_ORIENTATION,
        tooltip = DEFAULT_TOOLTIP,
        track = DEFAULT_TRACK,
        range,
        disabled,
        readOnly,
        invalid,
        required,
      } = merged as SliderResolvedProps;
      return {
        'data-size': size,
        'data-variant': variant,
        'data-orientation': orientation,
        'data-tooltip': tooltip,
        'data-track': track,
        'data-range': range ? '' : undefined,
        'data-disabled': (disabled ?? field?.disabled) ? '' : undefined,
        'data-readonly': (readOnly ?? field?.readOnly) ? '' : undefined,
        'data-invalid': (invalid ?? field?.invalid) ? '' : undefined,
        'data-required': (required ?? field?.required) ? '' : undefined,
      };
    },
  });

  const {
    // Consumed through the resolved state below (and as the root data-* hooks);
    // destructured so the <div> doesn't receive unknown DOM attributes.
    min: rawMin,
    max: rawMax,
    step: rawStep,
    range = false,
    value,
    defaultValue,
    onValueChange,
    onValueChangeEnd,
    disabled: ownDisabled,
    readOnly: ownReadOnly,
    invalid: ownInvalid,
    required: ownRequired,
    minDistance = DEFAULT_MIN_DISTANCE,
    orientation = DEFAULT_ORIENTATION,
    size: _size,
    variant: _variant,
    // Consumed as the `data-tooltip` / `data-track` root hooks above (the recipe
    // drives the value bubble and the inverted/none fill off them); pulled out
    // so they never land on the <div> as unknown attributes.
    tooltip: _tooltip,
    track: _track,
    formatValue,
    name,
    form,
    as,
    children,
    ref,
    ...nativeProps
  } = rest as SliderResolvedProps;

  const bounds = resolveBounds(rawMin, rawMax, rawStep);

  if (isDevelopment() && typeof rawMax === 'number' && Number.isFinite(rawMax) && rawMax <= bounds.min) {
    const message = `[Slider] \`max\` (${rawMax}) must be greater than \`min\` (${bounds.min}); falling back to ${bounds.max}.`;
    if (!warnedRanges.has('inverted-range')) {
      warnedRanges.add('inverted-range');
      // eslint-disable-next-line no-console
      console.warn(message);
    }
  }

  // Spar owns the behavior: value state, step snapping, keyboard and pointer
  // models, thumb crossing, Field wiring, the range `role="group"`, the
  // single slider's name forwarding and the hidden form inputs. The wrapper
  // adds the `tk-*` classes, the data-* hooks and the visual parts.
  // Spar names the range group and forwards a single slider's `aria-label` /
  // `aria-labelledby` to its thumb, reading the consumer's own props. Root
  // slotProps keep their old precedence: their `role` / `aria-label` /
  // `aria-labelledby` land on the wrapper last, through `SliderRootElement`.
  const { 'role': slotRole, 'aria-label': slotAriaLabel, 'aria-labelledby': slotAriaLabelledby, ...restRootAttrs } = rootAttrs as typeof rootAttrs & SlotAria;
  const slotAria: SlotAria = Object.fromEntries(
    Object.entries({ 'role': slotRole, 'aria-label': slotAriaLabel, 'aria-labelledby': slotAriaLabelledby }).filter(([key]) => key in rootAttrs),
  );
  const tag = (as ?? 'div') as ElementType;
  const elementProps = (Object.keys(slotAria).length > 0 ? { as: SliderRootElement, elementAs: tag, slotAria } : { as: tag }) as { as: ElementType };

  return (
    <SparSlider
      {...(nativeProps as Record<string, unknown>)}
      {...restRootAttrs}
      {...elementProps}
      ref={ref as React.Ref<HTMLDivElement>}
      min={rawMin}
      max={rawMax}
      step={rawStep}
      range={range}
      value={value}
      defaultValue={defaultValue}
      onValueChange={onValueChange as ((value: number | number[]) => void) | undefined}
      onValueChangeEnd={onValueChangeEnd as ((value: number | number[]) => void) | undefined}
      disabled={ownDisabled}
      readOnly={ownReadOnly}
      invalid={ownInvalid}
      required={ownRequired}
      minDistance={minDistance}
      orientation={orientation}
      formatValue={formatValue}
      name={name}
      form={form}
    >
      <SliderContextBridge>
        {/* The track is the whole default anatomy. Any indicator below it
            (e.g. `Slider.Ticks`) is anatomy, so it is added by composition
            rather than selected by a content prop — see the
            Input-modes-as-composition exception in the authoring contract. */}
        {children ?? <SliderTrack />}
      </SliderContextBridge>
    </SparSlider>
  );
};

interface SlotAria {
  'role'?: string;
  'aria-label'?: string;
  'aria-labelledby'?: string;
}

/** Renders the root element with the root slotProps' naming attributes applied last. */
const SliderRootElement = ({ elementAs: Tag, slotAria, ...props }: { elementAs: ElementType; slotAria: SlotAria } & Record<string, unknown>) => <Tag {...props} {...slotAria} />;

/**
 * Re-provides Spar's slider state under the wrapper's own context, so the
 * visual parts (Range, Ticks, Value, the thumb bubble) read it unchanged and a
 * part used outside a Slider keeps its error message.
 */
const SliderContextBridge = ({ children }: { children: ReactNode }) => <SliderProvider value={useSparSliderContext()}>{children}</SliderProvider>;

Slider.displayName = 'Slider';
