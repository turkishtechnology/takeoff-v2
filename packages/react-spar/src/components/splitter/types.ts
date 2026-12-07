import type { ElementType } from 'react';
import type {
  PolymorphicProps,
  SplitterHandleProps as SparSplitterHandleProps,
  SplitterPanelProps as SparSplitterPanelProps,
  SplitterProps as SparSplitterProps,
} from '@turkish-technology/spar';

import type { ClassNamesMap, SlotPropsMap } from '../../core';

/**
 * Handle look (Figma `type`): `basic` is a 2px line with a short marker,
 * `divided` a 1px line with a pill that shows a grip on hover and drag.
 */
export type SplitterType = 'basic' | 'divided';

/**
 * User-facing strings of a Splitter. Empty and whitespace-only values fall
 * back to the default.
 */
export interface SplitterLabels {
  /** Accessible name of every handle's separator. @defaultValue 'Resize panels' */
  handle: string;
  /** Collapse button that hides the previous panel. @defaultValue 'Collapse previous panel' */
  collapsePrevious: string;
  /** Collapse button that brings a collapsed previous panel back. @defaultValue 'Expand previous panel' */
  expandPrevious: string;
  /** Collapse button that hides the next panel. @defaultValue 'Collapse next panel' */
  collapseNext: string;
  /** Collapse button that brings a collapsed next panel back. @defaultValue 'Expand next panel' */
  expandNext: string;
}

export type SplitterSlot = 'root';
export type SplitterPanelSlot = 'root';
export type SplitterHandleSlot = 'root' | 'separator' | 'thumb' | 'collapseButton';

export interface SplitterOwnProps {
  /**
   * Handle look, for every handle of this splitter. Emitted as `data-type`
   * on the root and on each handle.
   * @defaultValue 'basic'
   */
  type?: SplitterType;
  /** Per-key overrides of the user-facing strings, merged over provider `defaultProps.labels`. */
  labels?: Partial<SplitterLabels>;
  /** Per-slot class name overrides. */
  classNames?: ClassNamesMap<SplitterSlot>;
  /** Per-slot HTML attribute overrides. */
  slotProps?: SlotPropsMap<SplitterSlot>;
}

export type SplitterProps<T extends ElementType = 'div'> = PolymorphicProps<
  'div',
  T,
  SplitterOwnProps &
    // Spar Splitter state surface: the layout axis, the controlled /
    // uncontrolled percent sizes and the disable switch. Nothing on Spar's
    // root is left out; the rest is the `<div>`'s own props.
    Pick<SparSplitterProps, 'orientation' | 'sizes' | 'defaultSizes' | 'onSizesChange' | 'disabled'>
>;

export interface SplitterPanelOwnProps {
  /** Per-slot class name overrides. */
  classNames?: ClassNamesMap<SplitterPanelSlot>;
  /** Per-slot HTML attribute overrides. */
  slotProps?: SlotPropsMap<SplitterPanelSlot>;
}

export type SplitterPanelProps<T extends ElementType = 'div'> = PolymorphicProps<
  'div',
  T,
  SplitterPanelOwnProps &
    // Spar SplitterPanel limits and the id its handle's `aria-controls`
    // points at. Its size is set on the root (`sizes` / `defaultSizes`).
    Pick<SparSplitterPanelProps, 'id' | 'minSize' | 'maxSize' | 'collapsible'>
>;

export interface SplitterHandleOwnProps {
  /**
   * Accessible name of the separator. Overrides `labels.handle`, e.g. to
   * name the panel it resizes.
   * @defaultValue 'Resize panels'
   */
  'aria-label'?: string;
  /** Per-slot class name overrides. */
  'classNames'?: ClassNamesMap<SplitterHandleSlot>;
  /** Per-slot HTML attribute overrides. */
  'slotProps'?: SlotPropsMap<SplitterHandleSlot>;
}

export type SplitterHandleProps<T extends ElementType = 'div'> = PolymorphicProps<
  'div',
  T,
  SplitterHandleOwnProps &
    // Spar SplitterHandle disable switch. The separator and collapse
    // triggers it holds are internal slots, so none of their props are picked.
    Pick<SparSplitterHandleProps, 'disabled'>
>;

declare module '../../core/theme' {
  interface ComponentThemeRegistry {
    Splitter: import('../../core').ComponentThemeConfig<SplitterProps>;
    SplitterPanel: import('../../core').ComponentThemeConfig<SplitterPanelProps>;
    SplitterHandle: import('../../core').ComponentThemeConfig<SplitterHandleProps, SplitterHandleSlot>;
  }
}
