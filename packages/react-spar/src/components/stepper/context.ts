import { createSafeContext } from '../../hooks';

import type { StepperMode } from './types';

/**
 * Visual settings the root hands to its parts. Behavior (active step,
 * selection gating, step registry, keyboard) lives in Spar's `Stepper`; read
 * it with Spar's `useStepperContext()` / `useStepperItemIndex()`.
 */
export interface StepperContextValue {
  mode: StepperMode;
  /** Accessible status suffix for completed steps (root-localized). */
  completedLabel: string;
  /** Accessible status suffix for errored steps (root-localized). */
  errorLabel: string;
}

export const [StepperProvider, useStepperContext] = createSafeContext<StepperContextValue>('StepperProvider');

/**
 * Boundary marker provided by each `Stepper.Item`, so `Stepper.Description`
 * used outside an item fails with a clear message. The description id itself
 * is registered with Spar's step.
 */
export type StepperItemContextValue = Record<string, never>;

export const [StepperItemProvider, useStepperItem] = createSafeContext<StepperItemContextValue>('Stepper.Item');
