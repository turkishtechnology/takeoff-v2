import type { CSSProperties, ElementType, ReactNode, RefObject } from 'react';
import type { Align, PolymorphicProps, Side } from '../../types';

/**
 * What a tour step points at.
 *
 * - a CSS selector, resolved with `document.querySelector` when the step opens
 * - an element, or a ref to one
 * - a function returning an element (read when the step opens)
 * - `null` / omitted: the step has no target and its content is centered
 *
 * A selector or function that finds nothing also centers the step.
 */
export type TourTarget = string | Element | RefObject<Element | null> | (() => Element | null) | null;

/**
 * Why a tour closed, passed to `onOpenChange(false, reason)`.
 *
 * - `'finish'`: Next pressed on the last step (`onFinish` ran first)
 * - `'close'`: a `TourClose` was pressed
 * - `'escape'`: Escape pressed inside the content
 * - `'programmatic'`: the render-prop / context `close()` was called
 */
export type TourCloseReason = 'finish' | 'close' | 'escape' | 'programmatic';

/**
 * Props for Tour
 * @remarks Headless, state-only root. Renders no DOM.
 */
export interface TourProps {
  /**
   * Base id for ARIA wiring. Each step's title and description ids derive
   * from it. Generated when omitted.
   */
  id?: string;

  /**
   * Controlled open state.
   */
  open?: boolean;

  /**
   * Initial open state (uncontrolled).
   * @defaultValue false
   */
  defaultOpen?: boolean;

  /**
   * Called when the tour opens or closes. `reason` says what closed it.
   */
  onOpenChange?: (open: boolean, reason?: TourCloseReason) => void;

  /**
   * Controlled zero-based index of the active step.
   */
  active?: number;

  /**
   * Initial active step (uncontrolled). The uncontrolled step goes back to
   * this index every time the tour opens.
   * @defaultValue 0
   */
  defaultActive?: number;

  /**
   * Called with the new index when the active step changes.
   */
  onActiveChange?: (index: number) => void;

  /**
   * Called when Next is pressed on the last step, right before the tour
   * closes with reason `'finish'`.
   */
  onFinish?: () => void;

  /**
   * Modal mode: the content gets `aria-modal="true"` and keeps focus inside
   * (Tab cycles within it). Pair it with `TourOverlay` to block the page.
   * @defaultValue true
   */
  modal?: boolean;

  /**
   * ArrowRight / ArrowLeft move to the next / previous step while focus is
   * inside the content (not inside a text field).
   * @defaultValue true
   */
  keyboardNavigation?: boolean;

  /**
   * Escape pressed inside the content closes the tour.
   * @defaultValue true
   */
  closeOnEscape?: boolean;

  /**
   * `TourOverlay`, `TourStep`s and anything else.
   */
  children?: ReactNode;
}

/**
 * Props for TourStep
 * @remarks Renders no DOM of its own: its children render only while it is
 * the active step of an open tour.
 */
export interface TourStepProps {
  /**
   * The element this step highlights. Without one (or when it cannot be
   * found) the content is centered on screen.
   */
  target?: TourTarget;

  /**
   * Preferred side of the target for the content. Flips when there is no room.
   * @defaultValue 'bottom'
   */
  side?: Side;

  /**
   * Alignment of the content along the chosen side.
   * @defaultValue 'center'
   */
  align?: Align;

  /**
   * Gap in pixels between the target and the content.
   * @defaultValue 12
   */
  sideOffset?: number;

  /**
   * Scroll the target into view when the step opens. `true` scrolls smoothly
   * to the centre of the viewport; pass `ScrollIntoViewOptions` to tune it.
   * Nothing scrolls when the target is already fully visible.
   * @defaultValue true
   */
  scrollIntoView?: boolean | ScrollIntoViewOptions;

  /**
   * Step content, typically a `TourContent`.
   */
  children?: ReactNode;
}

/**
 * Own props for TourOverlay
 */
export interface TourOverlayOwnProps {
  /**
   * Space in pixels between the target and the edge of the spotlight cutout.
   * @defaultValue 4
   */
  padding?: number;

  /**
   * Corner radius in pixels of the spotlight cutout.
   * @defaultValue 8
   */
  radius?: number;

  /**
   * Let the user click and focus the highlighted target through the cutout.
   * When `false` the cutout is visible but blocks pointer input.
   * @defaultValue false
   */
  allowTargetInteraction?: boolean;

  /**
   * Portal container.
   * @defaultValue document.body
   */
  container?: HTMLElement | null;
}

/**
 * Props for TourOverlay: the dimmed backdrop with a spotlight cutout around
 * the active step's target. Renders an `<svg>`.
 */
export type TourOverlayProps<T extends ElementType = 'svg'> = PolymorphicProps<'svg', T, TourOverlayOwnProps>;

/**
 * Own props for TourContent
 */
export interface TourContentOwnProps {
  /**
   * Portal container.
   * @defaultValue document.body
   */
  container?: HTMLElement | null;

  /**
   * Called when a step's content takes focus. Cancelable: `preventDefault()`
   * leaves focus where it is.
   */
  onOpenAutoFocus?: (event: Event) => void;

  /**
   * Called on Escape inside the content. `preventDefault()` keeps the tour open.
   */
  onEscapeKeyDown?: (event: KeyboardEvent) => void;
}

/**
 * Props for TourContent: the step card. Positioned next to the target, or
 * centered when the step has none.
 */
export type TourContentProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T, TourContentOwnProps>;

/**
 * Props for TourTitle: names the content (`aria-labelledby`).
 */
export type TourTitleProps<T extends ElementType = 'h2'> = PolymorphicProps<'h2', T>;

/**
 * Props for TourDescription: describes the content (`aria-describedby`).
 */
export type TourDescriptionProps<T extends ElementType = 'p'> = PolymorphicProps<'p', T>;

/**
 * State passed to the render-prop children of the step buttons.
 */
export interface TourNavigationRenderProps {
  /** Zero-based index of the active step. */
  active: number;
  /** Number of registered steps. */
  count: number;
  /** The active step is the first one. */
  isFirst: boolean;
  /** The active step is the last one. */
  isLast: boolean;
}

/**
 * Own props for TourNext / TourPrev / TourClose
 */
export interface TourButtonOwnProps {
  /** Content, or a render function receiving the navigation state. */
  children?: ReactNode | ((state: TourNavigationRenderProps) => ReactNode);
}

/**
 * Props for TourNext: next step, or finishes the tour on the last step.
 */
export type TourNextProps<T extends ElementType = 'button'> = PolymorphicProps<'button', T, TourButtonOwnProps>;

/**
 * Props for TourPrev: previous step. Renders nothing on the first step.
 */
export type TourPrevProps<T extends ElementType = 'button'> = PolymorphicProps<'button', T, TourButtonOwnProps>;

/**
 * Props for TourClose: closes (skips) the tour.
 */
export type TourCloseProps<T extends ElementType = 'button'> = PolymorphicProps<'button', T, TourButtonOwnProps>;

/**
 * Props for TourArrow: pointer drawn on the content edge facing the target.
 */
export type TourArrowProps<T extends ElementType = 'svg'> = PolymorphicProps<'svg', T>;

/**
 * Context shared by every Tour part.
 */
export interface TourContextValue {
  /** Whether the tour is open. */
  isOpen: boolean;
  /** Zero-based index of the active step. */
  active: number;
  /** Number of registered steps. */
  count: number;
  /** Whether the tour is modal. */
  modal: boolean;
  /** Whether arrow-key navigation is on. */
  keyboardNavigation: boolean;
  /** Whether Escape closes the tour. */
  closeOnEscape: boolean;
  /** Base id for ARIA wiring. */
  baseId: string;
  /** Go to the next step, or finish on the last one. */
  next: () => void;
  /** Go to the previous step. No-op on the first one. */
  prev: () => void;
  /** Go to a step by index (clamped). */
  goTo: (index: number) => void;
  /** Open the tour. */
  open: () => void;
  /** Close the tour. */
  close: (reason?: TourCloseReason) => void;
  /** Element highlighted by the active step, `null` when it has none. */
  activeTarget: Element | null;
  /** @internal Steps publish their resolved target here. */
  setActiveTarget: (target: Element | null) => void;
  /** @internal Step registration. */
  registerStep: (id: string) => void;
  /** @internal Step registration. */
  unregisterStep: (id: string) => void;
  /** @internal Index of a registered step, `-1` when unknown. */
  getStepIndex: (id: string) => number;
}

/**
 * Context provided by the active TourStep.
 */
export interface TourStepContextValue {
  /** Index of this step. */
  index: number;
  /** Resolved target, `null` when the step is centered. */
  target: Element | null;
  side: Side;
  align: Align;
  sideOffset: number;
  /** Id of this step's title. */
  titleId: string;
  /** Id of this step's description. */
  descriptionId: string;
}

/**
 * Context provided by TourContent to its arrow.
 */
export interface TourContentContextValue {
  arrowRef: RefObject<Element | null>;
  arrowStyles: CSSProperties;
  side: Side;
  align: Align;
}
