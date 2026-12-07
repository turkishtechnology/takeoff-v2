import type { ElementType, ReactNode } from 'react';
import type { Orientation, PolymorphicProps } from '../../types';

/** A step's progress status relative to the active step. */
export type StepperStepStatus = 'inactive' | 'active' | 'completed';

/** Payload of the root's `onStepClick` callback. */
export interface StepperStepClickDetail {
  /** Zero-based index of the pressed step. */
  index: number;
  /** The step's status at the time of the press. */
  status: StepperStepStatus;
}

/**
 * Per-step behavior facts the root needs for selection gating. Read from each
 * `Stepper.Item`'s props.
 */
export interface StepperStepMeta {
  error: boolean;
  disabled: boolean;
  isClickable: boolean;
}

/** Everything a step needs to render, resolved by the root. */
export interface StepperStepState {
  /** Progress status relative to the active step. */
  status: StepperStepStatus;
  /** Whether this is the active step. */
  isActive: boolean;
  /** Whether pressing this step may change the active step. */
  isSelectable: boolean;
}

/**
 * Own props for the Stepper root component
 */
export interface StepperOwnProps {
  /**
   * Controlled zero-based index of the active step. The mode (controlled or
   * uncontrolled) is fixed on the first render.
   */
  active?: number;

  /**
   * Uncontrolled initial active step.
   * @defaultValue 0
   */
  defaultActive?: number;

  /**
   * Called when a press changes the active step.
   * @param index - The new active step index
   */
  onActiveChange?: (index: number) => void;

  /**
   * Called when a clickable step is pressed, including the active step.
   * Non-clickable steps never call it.
   */
  onStepClick?: (detail: StepperStepClickDetail) => void;

  /**
   * Axis of the steps; selects the arrow keys that move focus.
   * @defaultValue 'horizontal'
   */
  orientation?: Orientation;

  /**
   * Linear progression: only previous steps, or the next step while the
   * active one is neither errored nor disabled, can be selected.
   * @defaultValue false
   */
  linear?: boolean;

  /** `Stepper.Item` elements. Only elements count as steps. */
  children?: ReactNode;
}

export type StepperProps<T extends ElementType = 'ol'> = PolymorphicProps<'ol', T, StepperOwnProps>;

/**
 * Own props for one step
 */
export interface StepperItemOwnProps {
  /**
   * Marks the step as errored. Under `linear`, an errored active step blocks
   * moving to the next one.
   * @defaultValue false
   */
  error?: boolean;

  /**
   * Disables the step's trigger.
   * @defaultValue false
   */
  disabled?: boolean;

  /**
   * Whether pressing the step can select it. A non-clickable trigger leaves
   * the tab and arrow-key order.
   * @defaultValue true
   */
  isClickable?: boolean;

  children?: ReactNode;
}

export type StepperItemProps<T extends ElementType = 'li'> = PolymorphicProps<'li', T, StepperItemOwnProps>;

/** The step's button. Owns the press, `aria-current` and focus order. */
export type StepperTriggerProps = PolymorphicProps<'button', 'button'>;

/**
 * The step's description. Referenced by the trigger's `aria-describedby` and
 * kept out of the trigger's accessible name.
 */
export type StepperDescriptionProps<T extends ElementType = 'span'> = PolymorphicProps<'span', T, { children?: ReactNode }>;

export interface StepperContextValue {
  /** Resolved active step index. */
  active: number;
  /** Axis of the steps. */
  orientation: Orientation;
  /** Whether linear progression is on. */
  linear: boolean;
  /**
   * Resolves a step's status and selectability. Pass the step's own facts as
   * `selfMeta`; they are used for the step itself, while the linear rule
   * reads the active step's facts from the root's children.
   */
  getStepState: (index: number, selfMeta?: StepperStepMeta) => StepperStepState;
  /** Activates the step at `index` when selection gating allows it. */
  selectStep: (index: number) => void;
  /** Forwards a step press to the root `onStepClick` callback. */
  emitStepClick: (detail: StepperStepClickDetail) => void;
  /**
   * Registers a step's behavior facts under its index (effect use). They take
   * precedence over the facts read from the root's children, which matters
   * when a step is wrapped in another component. Returns the cleanup.
   */
  registerStep: (index: number, meta: StepperStepMeta) => () => void;
  /** Registers a trigger element for arrow-key focus movement. */
  registerTrigger: (index: number, element: HTMLButtonElement | null) => void;
}

export interface StepperItemContextValue extends StepperStepState, StepperStepMeta {
  /** Zero-based position of the step among the root's element children. */
  index: number;
  /** Id of the registered `Stepper.Description`, if any. */
  descriptionId: string | undefined;
  /** Registers the description id. Returns the unregister cleanup. */
  registerDescription: (id: string) => () => void;
}
