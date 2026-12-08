import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { DayPicker, type ClassNames as DayPickerClassNames, type DayPickerProps } from 'react-day-picker';

import { useSlots, composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';
import { useProviderDirection } from '../../provider-context';

import { CalendarBase, calendarRangeClassNames } from './base';
import { DEFAULT_HEADER_TYPE, DEFAULT_MODE, DEFAULT_SIZE, DEFAULT_VIEW } from './defaults';
import { createEngineComponents, type CalendarViewState } from './engine-components';
import { assignRef, buildDisabledMatchers, isSameCalendarMonth, selectionAnchor } from './helpers';
import { ENGINE_CLASSNAME_RESET, SLOT_TO_UI, type SlotAttrsMap } from './slots';
import type { CalendarDayRenderer, CalendarHeaderType, CalendarMode, CalendarProps, CalendarSize, CalendarSlot, CalendarValue, CalendarView } from './types';

/**
 * The wrapper's flattened view of the discriminated {@link CalendarProps} union.
 * Composition (`composeRootAttrs`, the slot loop) and the engine handoff both
 * work on one shape; the union exists to type the *call site*, where `mode`
 * narrows `value` / `onValueChange`.
 */
type CalendarFlatProps = Omit<CalendarProps, 'mode' | 'value' | 'defaultValue' | 'onValueChange'> & {
  mode?: CalendarMode;
  value?: CalendarValue;
  defaultValue?: CalendarValue;
  onValueChange?: (value: CalendarValue) => void;
  min?: number;
  max?: number;
  excludeDisabled?: boolean;
};

// `useLayoutEffect` warns on the server, where there is nothing to measure.
const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/**
 * Calendar — a month grid built on `react-day-picker`.
 *
 * Spar ships no date primitive, so the engine here is third-party (the Table /
 * TanStack precedent). Every class name in the rendered tree is wrapper-owned
 * and no engine stylesheet is imported; the engine keeps date arithmetic,
 * selection, keyboard navigation and ARIA.
 *
 * @example
 * ```tsx
 * const [date, setDate] = useState<Date>();
 * <Calendar value={date} onValueChange={setDate} minDate={new Date()} />
 * ```
 */
export const Calendar = (props: CalendarProps) => {
  const theme = useComponentTheme('Calendar');
  const slotAttrsOf = useSlots(CalendarBase, theme, props);

  const { rootAttrs, rest } = composeRootAttrs<CalendarProps, CalendarSlot>(CalendarBase, props, theme, {
    // `data-size` is takeoff-v2's own visual vocabulary. The engine's root
    // already emits `data-mode`, `data-multiple-months`, `data-week-numbers`
    // and `data-nav-layout`, so those are not mirrored here (rule 7).
    stateAttrs: ({ size = DEFAULT_SIZE, headerType = DEFAULT_HEADER_TYPE }) => ({
      'data-size': size as CalendarSize,
      'data-header-type': headerType as CalendarHeaderType,
    }),
  });

  const {
    mode = DEFAULT_MODE,
    value,
    defaultValue,
    onValueChange,
    minDate,
    maxDate,
    disabledDates,
    allowedDates,
    disabledWeekDays,
    firstDayOfWeekIndex,
    size: _size,
    headerType: _headerType,
    view: viewProp,
    defaultView = DEFAULT_VIEW,
    onViewChange,
    ref,
    min,
    max,
    excludeDisabled,
    renderDay,
    ...engine
  } = rest as CalendarFlatProps;

  // Controlled-ness is decided by whether `value` was **passed**, not by whether
  // it currently holds a date. A date picker's controlled value is `undefined`
  // until the user picks something, so reading the value would latch the very
  // common `value={date}` / `const [date, setDate] = useState<Date>()` call site
  // as uncontrolled and then silently ignore the parent — a preset button, a
  // reset, or a saved value arriving late would never reach the grid. This is
  // also why `useControllableState` is not used here: it latches on the first
  // render's value by design, which suits a non-nullable value and not this one.
  //
  // Asked of `props`, not of `rest`: `resolveProps` merges the theme's
  // `defaultProps` into `rest`, and a provider-level default is a *fallback* —
  // a theme that sets `value` must not put every instance into controlled mode
  // with no handler to advance it. It still seeds the uncontrolled state, which
  // is what a fallback means here.
  const isControlled = 'value' in props;
  const [uncontrolledValue, setUncontrolledValue] = useState<CalendarValue>(isControlled ? undefined : (value ?? defaultValue));
  const selected = isControlled ? value : uncontrolledValue;

  const setSelected = (next: CalendarValue) => {
    if (!isControlled) setUncontrolledValue(next);
    onValueChange?.(next);
  };

  // A value set from outside the grid scrolls the grid to it.
  //
  // The engine reads `defaultMonth` once and then owns the displayed month, so
  // a preset button, a typed date or a value restored from a form would select
  // a day that is off-screen. Following the selection is what a picker means by
  // "show me this date", and it is the wiring every composition had to write by
  // hand (`setValue` plus `setMonth`, kept in step).
  //
  // Deliberately narrow, so it cannot fight the two callers who already own the
  // month:
  // - A passed `month` wins outright — that parent is driving the grid, and
  //   this would be a second writer to the same state.
  // - Only a *different month* moves the grid. Picking another day in the
  //   month on screen, or re-selecting the same one, changes nothing, so
  //   paging away and clicking a day does not yank the view back.
  // - The anchor is compared against what is displayed *now*, not against the
  //   previous value: after the user pages the grid themselves the displayed
  //   month is theirs, and re-running this effect (on an unrelated re-render)
  //   must not undo that.
  const isMonthControlled = engine.month !== undefined;
  const anchor = selectionAnchor(selected);
  const [followedMonth, setFollowedMonth] = useState<Date | undefined>(undefined);
  const displayedMonthRef = useRef<Date | undefined>(undefined);

  // Depended on as two integers rather than as the Date: a parent re-creating
  // an equal Date each render must not re-trigger the scroll.
  const anchorYear = anchor?.getFullYear();
  const anchorMonth = anchor?.getMonth();

  useEffect(() => {
    if (isMonthControlled || anchorYear === undefined || anchorMonth === undefined) return;
    const displayed = displayedMonthRef.current;
    const target = new Date(anchorYear, anchorMonth, 1);
    if (displayed && isSameCalendarMonth(displayed, target)) return;
    displayedMonthRef.current = target;
    setFollowedMonth(target);
  }, [isMonthControlled, anchorYear, anchorMonth]);

  // The engine reports every move (arrows, board, and the follow above), so the
  // displayed month is tracked here and handed back as the controlled `month`.
  const handleMonthChange = (next: Date) => {
    displayedMonthRef.current = next;
    setFollowedMonth(next);
    engine.onMonthChange?.(next);
  };

  // The caption triggers cannot coexist with the engine's `<select>`
  // navigation — that layout reuses the caption-label node — but the boards
  // themselves work in every layout.
  const triggersEnabled = !engine.captionLayout?.startsWith('dropdown');
  // Read from `props` for the same reason as `value` above — a theme default
  // must not force controlled mode — but by its value rather than its presence,
  // for the opposite one: a board is always one of three, so `undefined` is not
  // a state a parent can be in, where a date is `undefined` until it is picked.
  // That is also what keeps `view={undefined}` (an optional prop forwarded on, a
  // `useState<CalendarView>()`) from latching and leaving the body on no board
  // at all. A theme default still chooses the opening board.
  const isViewControlled = props.view !== undefined;
  const [uncontrolledView, setUncontrolledView] = useState<CalendarView>(viewProp ?? defaultView);
  const view = isViewControlled ? (props.view as CalendarView) : uncontrolledView;

  const setView = (next: CalendarView) => {
    if (!isViewControlled) setUncontrolledView(next);
    onViewChange?.(next);
  };

  const panelId = useId();
  const panelRef = useRef<HTMLDivElement | null>(null);
  const restoreRef = useRef<HTMLElement | null>(null);
  const pendingFocusRef = useRef(false);

  const navigationDisabled = Boolean(engine.disableNavigation);

  const viewState: CalendarViewState = { triggersEnabled, view, setView, navigationDisabled, minDate, maxDate, panelId, panelRef, restoreRef, pendingFocusRef };
  const viewRef = useRef<CalendarViewState>(viewState);
  viewRef.current = viewState;

  // Per-slot attrs: the root comes from `composeRootAttrs` (so theme
  // `defaultProps` reach `data-size`), every other slot is composed at what is
  // effectively its render site — the `components` override that renders it.
  // `className` is split out of each because the engine owns the `className`
  // prop of every node it renders; it is handed over through `classNames`
  // instead.
  const slotAttrs = {} as SlotAttrsMap;
  const classNames: DayPickerClassNames = { ...ENGINE_CLASSNAME_RESET, ...calendarRangeClassNames };

  for (const slot of CalendarBase.slots) {
    const composed =
      slot === 'root'
        ? // `data-view` is live state, not a resolved prop, so it is layered on
          // here rather than through `stateAttrs`.
          { ...rootAttrs, 'data-view': view }
        : slotAttrsOf(slot);

    const uiKey = SLOT_TO_UI[slot as keyof typeof SLOT_TO_UI] as keyof DayPickerClassNames | undefined;

    // A panel slot has no engine counterpart, so its class stays on the attrs
    // the override spreads instead of going through `classNames`.
    if (uiKey === undefined) {
      slotAttrs[slot] = composed;
      continue;
    }

    const { className, ...attrs } = composed;
    slotAttrs[slot] = attrs;
    classNames[uiKey] = className ?? '';
  }

  const attrsRef = useRef(slotAttrs);
  attrsRef.current = slotAttrs;
  // The engine takes the direction as a prop: it mirrors its own arrow keys
  // and writes `dir` on the root from it. A page that is right-to-left through
  // the provider or an inherited `dir` passes no such prop, so it is resolved
  // here — the `dir` prop first, then the provider's, then the direction the
  // root inherits. Only an inherited *rtl* is turned into a prop, so a
  // left-to-right page renders exactly what it always did.
  const providerDirection = useProviderDirection();
  const rootNodeRef = useRef<HTMLDivElement | null>(null);
  const [inheritsRtl, setInheritsRtl] = useState(false);
  const explicitDirection = engine.dir ?? providerDirection;
  useIsomorphicLayoutEffect(() => {
    if (explicitDirection) return;
    // Asked of the parent: the root's own direction would echo the `dir` this
    // very effect causes to be written.
    const parent = rootNodeRef.current?.parentElement;
    if (parent) setInheritsRtl(getComputedStyle(parent).direction === 'rtl');
  });
  const direction = explicitDirection ?? (inheritsRtl ? 'rtl' : undefined);

  const consumerRef = useRef(ref);
  consumerRef.current = ref;
  const trackRoot = useCallback((node: HTMLDivElement | null) => {
    rootNodeRef.current = node;
    assignRef(consumerRef.current, node);
  }, []);
  const refRef = useRef<typeof ref>(trackRoot);
  const renderDayRef = useRef<CalendarDayRenderer | undefined>(renderDay);
  renderDayRef.current = renderDay;

  const components = useMemo(() => createEngineComponents(attrsRef, refRef, viewRef, renderDayRef), []);

  const disabled = buildDisabledMatchers({ minDate, maxDate, disabledDates, allowedDates, disabledWeekDays });

  // One handoff to the engine. `mode` decides which member of the engine's own
  // discriminated union this is, which no single object literal can express —
  // hence the cast, immediately after the props that vary by mode are assembled.
  const engineProps = {
    ...engine,
    dir: direction,
    // A board belongs to the calendar, not to a month, so only one month is
    // displayed while one is open — the board would otherwise be repeated per
    // month, `id` and all. Mapped on the prop rather than by dropping the extra
    // months from the `Month` override, which would take the engine's
    // navigation down with them: `navLayout="after"` and `"around"` render it
    // inside a month.
    numberOfMonths: view === 'day' ? engine.numberOfMonths : 1,
    // A passed `month` stays in charge; otherwise the month the grid follows is
    // whatever it was last moved to — by the user's own navigation or by the
    // selection above. `defaultMonth` still seeds the first render, because
    // `followedMonth` is undefined until something moves.
    month: isMonthControlled ? engine.month : followedMonth,
    onMonthChange: handleMonthChange,
    mode,
    selected,
    onSelect: setSelected,
    disabled,
    startMonth: minDate,
    endMonth: maxDate,
    weekStartsOn: firstDayOfWeekIndex,
    min,
    max,
    excludeDisabled,
    classNames,
    components,
  } as unknown as DayPickerProps;

  return <DayPicker {...engineProps} />;
};

Calendar.displayName = 'Calendar';
