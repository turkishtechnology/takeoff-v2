import { createContext, useContext } from 'react';
import type { StepperContextValue, StepperItemContextValue } from '../types';

export const StepperContext = createContext<StepperContextValue | null>(null);

/** Position handed to each step by the root, from its place among the root's children. */
export const StepperItemIndexContext = createContext<number | null>(null);

export const StepperItemContext = createContext<StepperItemContextValue | null>(null);

/**
 * Hook to access the Stepper context. Must be used within a Stepper.
 *
 * @returns StepperContextValue with the active step and the selection actions
 * @throws Error if used outside of a Stepper
 */
export const useStepperContext = (): StepperContextValue => {
  const context = useContext(StepperContext);
  if (!context) {
    throw new Error('Stepper components must be used within a Stepper');
  }
  return context;
};

/**
 * Hook to read a step's index. Must be used inside a direct child of a
 * Stepper (a `Stepper.Item` or a component that renders one).
 *
 * @throws Error if used outside of a Stepper step
 */
export const useStepperItemIndex = (): number => {
  const index = useContext(StepperItemIndexContext);
  if (index === null) {
    throw new Error('Stepper.Item must be a direct child of a Stepper');
  }
  return index;
};

/**
 * Hook to access the enclosing step's state. Must be used within a Stepper.Item.
 *
 * @throws Error if used outside of a Stepper.Item
 */
export const useStepperItemContext = (): StepperItemContextValue => {
  const context = useContext(StepperItemContext);
  if (!context) {
    throw new Error('Stepper.Trigger and Stepper.Description must be used within a Stepper.Item');
  }
  return context;
};
