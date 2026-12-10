import {
  Animation as DayPickerAnimation,
  DayFlag as DayPickerDayFlag,
  SelectionState as DayPickerSelectionState,
  UI as DayPickerUI,
  type ClassNames as DayPickerClassNames,
} from 'react-day-picker';

import type { CalendarSlot } from './types';

export type SlotAttrs = Record<string, unknown>;
export type SlotAttrsMap = Record<CalendarSlot, SlotAttrs>;

/**
 * Slot key → the engine's `classNames` / `components` key.
 *
 * Partial on purpose: `captionTrigger`, `monthYearGrid` and `monthYearCell`
 * belong to the month/year panel, which the engine does not render, so they
 * have no upstream key and keep their `className` on the slot attrs instead.
 */
export const SLOT_TO_UI = {
  root: DayPickerUI.Root,
  months: DayPickerUI.Months,
  month: DayPickerUI.Month,
  nav: DayPickerUI.Nav,
  previousMonthButton: DayPickerUI.PreviousMonthButton,
  nextMonthButton: DayPickerUI.NextMonthButton,
  chevron: DayPickerUI.Chevron,
  monthCaption: DayPickerUI.MonthCaption,
  captionLabel: DayPickerUI.CaptionLabel,
  dropdowns: DayPickerUI.Dropdowns,
  dropdownRoot: DayPickerUI.DropdownRoot,
  dropdown: DayPickerUI.Dropdown,
  monthGrid: DayPickerUI.MonthGrid,
  weekdays: DayPickerUI.Weekdays,
  weekday: DayPickerUI.Weekday,
  weeks: DayPickerUI.Weeks,
  week: DayPickerUI.Week,
  weekNumber: DayPickerUI.WeekNumber,
  weekNumberHeader: DayPickerUI.WeekNumberHeader,
  day: DayPickerUI.Day,
  dayButton: DayPickerUI.DayButton,
  footer: DayPickerUI.Footer,
} as const satisfies Partial<Record<CalendarSlot, string>>;

/**
 * Every engine class-name key blanked. The engine merges its defaults per key
 * (`{ ...getDefaultClassNames(), ...props.classNames }`), so starting from a
 * full reset is what guarantees **no `rdp-*` class reaches the DOM** — including
 * keys a future engine release adds. The wrapper's own `tk-*` classes are
 * layered on top of this.
 */
export const ENGINE_CLASSNAME_RESET = Object.fromEntries(
  [...Object.values(DayPickerUI), ...Object.values(DayPickerDayFlag), ...Object.values(DayPickerSelectionState), ...Object.values(DayPickerAnimation)].map(key => [key, '']),
) as DayPickerClassNames;

/**
 * Consumer `slotProps` sit **underneath** the engine's own wiring, so a stray
 * `onClick` in `slotProps.dayButton` can never replace the handler that makes
 * selection work — the same precedence `buildSlotAttrs` applies for canonical
 * attrs. Engine entries that are `undefined` are skipped rather than assigned,
 * so an unset engine prop does not blank a value the consumer did set.
 */
export const mergeSlotAttrs = (slotAttrs: SlotAttrs, engineProps: Record<string, unknown>): Record<string, unknown> => {
  const merged: Record<string, unknown> = { ...slotAttrs };
  for (const key in engineProps) {
    const value = engineProps[key];
    if (value !== undefined) merged[key] = value;
  }
  return merged;
};
