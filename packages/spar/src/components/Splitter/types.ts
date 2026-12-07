import type { ElementType, ReactNode, RefObject } from 'react';
import type { Orientation, PolymorphicProps } from '../../types';

/**
 * Size limits of one panel, in percent of the splitter
 */
export interface SplitterPanelConstraints {
  /** Smallest size the panel can be dragged to */
  minSize: number;
  /** Largest size the panel can be dragged to */
  maxSize: number;
  /** Whether the panel can collapse to 0 */
  collapsible: boolean;
}

/**
 * A registered panel
 * @internal
 */
export interface SplitterPanelEntry extends SplitterPanelConstraints {
  /** The panel element, used to order panels and measure the splitter */
  node: HTMLElement;
}

/**
 * Context value shared by the Splitter parts
 * @internal
 */
export interface SplitterContextValue {
  /** Layout axis */
  orientation: Orientation;
  /** Whether every handle is disabled */
  disabled: boolean;
  /** Panel ids in document order */
  panelIds: string[];
  /** Panel entries in document order */
  panels: SplitterPanelEntry[];
  /** One size per panel, in document order, summing to 100 */
  sizes: number[];
  /** Commits new sizes (no-op when nothing changed) */
  setSizes: (sizes: number[]) => void;
  /** The size a collapsed panel goes back to, by panel id */
  restoreSizes: RefObject<Map<string, number>>;
  /** Registers or updates a panel */
  registerPanel: (id: string, entry: SplitterPanelEntry) => void;
  /** Removes a panel */
  unregisterPanel: (id: string) => void;
}

/**
 * What a collapse trigger does when pressed
 */
export type SplitterCollapseAction = 'collapse' | 'expand';

/**
 * Which way a collapse trigger moves the handle: `start` towards the
 * previous panel (left, or up), `end` towards the next one
 */
export type SplitterCollapseDirection = 'start' | 'end';

/**
 * Context value shared by a SplitterHandle's parts
 */
export interface SplitterHandleContextValue {
  /** Index of the panel before the handle, or -1 until the handle sits between two panels */
  index: number;
  /** Whether the handle is disabled (its own `disabled` or the splitter's) */
  disabled: boolean;
  /** Whether a pointer is dragging the handle */
  isDragging: boolean;
  /** Marks the handle as dragged or not */
  setDragging: (dragging: boolean) => void;
  /** What the trigger for `direction` would do, or `null` when it has nothing to do */
  getCollapseAction: (direction: SplitterCollapseDirection) => SplitterCollapseAction | null;
  /** Runs the trigger action for `direction` */
  collapse: (direction: SplitterCollapseDirection) => void;
  /**
   * Collapses the previous panel, or restores it when collapsed, when it is
   * collapsible; otherwise does the same for the next panel. Returns whether
   * anything was collapsible (the Enter key).
   */
  toggleCollapse: () => boolean;
}

/**
 * Own props for Splitter
 */
export interface SplitterOwnProps {
  /**
   * Layout axis. `horizontal` places the panels side by side with vertical
   * handles; `vertical` stacks them with horizontal handles.
   * @defaultValue 'horizontal'
   */
  orientation?: Orientation;
  /**
   * Controlled panel sizes in percent, one per panel in document order. They
   * are scaled to sum to 100; a list that does not have one valid entry per
   * panel shares the space equally.
   */
  sizes?: number[];
  /**
   * Initial panel sizes for uncontrolled usage, with the same rules as
   * `sizes`. Panels share the space equally when omitted.
   */
  defaultSizes?: number[];
  /**
   * Called with the new sizes whenever a drag, a key press or a collapse
   * trigger changes them (on every pointer move while dragging).
   * @param sizes - One size per panel, in percent, summing to 100
   */
  onSizesChange?: (sizes: number[]) => void;
  /**
   * Disables every handle: no dragging, keys or collapse triggers.
   * @defaultValue false
   */
  disabled?: boolean;
}

/**
 * Props for Splitter
 * @remarks Flex container that owns the panel sizes
 */
export type SplitterProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T, SplitterOwnProps>;

/**
 * Own props for SplitterPanel
 */
export interface SplitterPanelOwnProps {
  /**
   * Panel id, the target of the previous handle's `aria-controls`.
   * Generated when omitted.
   */
  id?: string;
  /**
   * Smallest size the panel can be resized to, in percent.
   * @defaultValue 0
   */
  minSize?: number;
  /**
   * Largest size the panel can be resized to, in percent.
   * @defaultValue 100
   */
  maxSize?: number;
  /**
   * Lets the panel collapse to 0: by dragging past half its `minSize`, by
   * Home / End / Enter on the handle, or by a collapse trigger.
   * @defaultValue false
   */
  collapsible?: boolean;
}

/**
 * Props for SplitterPanel
 * @remarks One resizable area; its size is applied as an inline `flex` value
 */
export type SplitterPanelProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T, SplitterPanelOwnProps>;

/**
 * Own props for SplitterHandle
 */
export interface SplitterHandleOwnProps {
  /**
   * Disables this handle: no dragging, keys or collapse triggers.
   * @defaultValue false
   */
  disabled?: boolean;
}

/**
 * Props for SplitterHandle
 * @remarks Container placed between two panels; holds the separator and the collapse triggers
 */
export type SplitterHandleProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T, SplitterHandleOwnProps>;

/**
 * Props for SplitterSeparator
 * @remarks The focusable `role="separator"` that is dragged and takes the keys
 */
export type SplitterSeparatorProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T>;

/**
 * Render props provided to SplitterCollapseTrigger children
 */
export interface SplitterCollapseTriggerRenderProps {
  /** What pressing the trigger does */
  action: SplitterCollapseAction;
}

/**
 * Own props for SplitterCollapseTrigger
 */
export interface SplitterCollapseTriggerOwnProps {
  /**
   * `start` collapses the previous panel, or expands a collapsed next panel;
   * `end` collapses the next panel, or expands a collapsed previous panel.
   */
  direction: SplitterCollapseDirection;
  /**
   * Trigger content, or a render function receiving `{ action }`
   */
  children?: ReactNode | ((props: SplitterCollapseTriggerRenderProps) => ReactNode);
}

/**
 * Props for SplitterCollapseTrigger
 * @remarks Button that collapses or expands a panel next to the handle; renders nothing while it has no action
 */
export type SplitterCollapseTriggerProps<T extends ElementType = 'button'> = PolymorphicProps<'button', T, SplitterCollapseTriggerOwnProps>;
