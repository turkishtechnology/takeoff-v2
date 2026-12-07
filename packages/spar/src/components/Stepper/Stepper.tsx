import { Children, isValidElement, useCallback, useMemo, useRef, useState, type ElementType, type KeyboardEvent } from 'react';
import { StepperContext, StepperItemIndexContext } from './hooks';
import type { StepperContextValue, StepperProps, StepperStepClickDetail, StepperStepMeta } from './types';

/**
 * Stepper root: a list of steps that owns the active step, linear selection
 * gating and arrow-key focus movement between step triggers.
 *
 * Each element child is a step and gets its index from its position; stray
 * text nodes do not shift the indexes. Spar adds no `data-*` attributes here:
 * read the state from `useStepperContext()` / `useStepperItemContext()`, or
 * style off `aria-current="step"`.
 */
export const Stepper = <T extends ElementType = 'ol'>({
  active: controlledActive,
  defaultActive = 0,
  onActiveChange,
  onStepClick,
  orientation = 'horizontal',
  linear = false,
  as,
  children,
  onKeyDown,
  ...props
}: StepperProps<T>) => {
  const Component = as || 'ol';

  // Callbacks are read through refs so inline handlers (a new identity on
  // every render) don't invalidate the context value.
  const onActiveChangeRef = useRef(onActiveChange);
  onActiveChangeRef.current = onActiveChange;
  const onStepClickRef = useRef(onStepClick);
  onStepClickRef.current = onStepClick;

  // The mode is fixed on the first render, like native inputs: a stepper that
  // mounts controlled stays controlled, so an `active` that later becomes
  // `undefined` never falls back to stale internal state.
  const { current: isControlled } = useRef(controlledActive !== undefined);
  const [uncontrolledActive, setUncontrolledActive] = useState(defaultActive);
  const active = (isControlled ? controlledActive : uncontrolledActive) ?? 0;

  const setActive = useCallback(
    (index: number) => {
      if (!isControlled) setUncontrolledActive(index);
      onActiveChangeRef.current?.(index);
    },
    [isControlled],
  );

  const [stepsMeta, setStepsMeta] = useState<ReadonlyMap<number, StepperStepMeta>>(new Map());

  // One traversal feeds both the index providers and the render-time meta
  // snapshot. Only valid elements consume a step index.
  const { items, renderStepsMeta } = useMemo(() => {
    const meta = new Map<number, StepperStepMeta>();
    let stepIndex = 0;

    const items = Children.toArray(children).map(child => {
      if (!isValidElement<Partial<StepperStepMeta>>(child)) return child;
      const index = stepIndex++;
      const { error = false, disabled = false, isClickable = true } = child.props;
      meta.set(index, { error, disabled, isClickable });
      return (
        <StepperItemIndexContext.Provider key={child.key ?? index} value={index}>
          {child}
        </StepperItemIndexContext.Provider>
      );
    });

    return { items, renderStepsMeta: meta };
  }, [children]);

  const registerStep = useCallback((index: number, meta: StepperStepMeta) => {
    setStepsMeta(previous => new Map(previous).set(index, meta));
    return () => {
      setStepsMeta(previous => {
        const next = new Map(previous);
        next.delete(index);
        return next;
      });
    };
  }, []);

  const triggersRef = useRef(new Map<number, HTMLButtonElement>());
  const registerTrigger = useCallback((index: number, element: HTMLButtonElement | null) => {
    if (element) triggersRef.current.set(index, element);
    else triggersRef.current.delete(index);
  }, []);

  const emitStepClick = useCallback((detail: StepperStepClickDetail) => {
    onStepClickRef.current?.(detail);
  }, []);

  const contextValue = useMemo<StepperContextValue>(() => {
    // The target must be clickable and enabled; under linear progression only
    // previous steps, or the next step while the current one is neither
    // errored nor disabled, qualify. Registered facts win over the children
    // snapshot; `selfMeta` covers a step asking about itself before its
    // registration effect has run (first paint, SSR).
    const canSelectStep = (index: number, selfMeta?: StepperStepMeta): boolean => {
      const target = stepsMeta.get(index) ?? selfMeta ?? renderStepsMeta.get(index);
      if (!target || target.disabled || !target.isClickable) return false;
      if (!linear) return true;
      if (index < active) return true;
      if (index === active + 1) {
        const current = stepsMeta.get(active) ?? renderStepsMeta.get(active);
        return !current?.error && !current?.disabled;
      }
      return false;
    };

    return {
      active,
      orientation,
      linear,
      getStepState: (index, selfMeta) => ({
        status: index < active ? 'completed' : index === active ? 'active' : 'inactive',
        isActive: index === active,
        isSelectable: canSelectStep(index, selfMeta),
      }),
      selectStep: index => {
        if (index !== active && canSelectStep(index)) setActive(index);
      },
      emitStepClick,
      registerStep,
      registerTrigger,
    };
  }, [active, orientation, linear, stepsMeta, renderStepsMeta, setActive, emitStepClick, registerStep, registerTrigger]);

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    (onKeyDown as ((event: KeyboardEvent<HTMLElement>) => void) | undefined)?.(event);
    if (event.defaultPrevented) return;

    const forwardKey = orientation === 'horizontal' ? 'ArrowRight' : 'ArrowDown';
    const backwardKey = orientation === 'horizontal' ? 'ArrowLeft' : 'ArrowUp';
    if (event.key !== forwardKey && event.key !== backwardKey && event.key !== 'Home' && event.key !== 'End') return;

    // Only this stepper's own triggers: a nested stepper registers its
    // triggers with its own root, so its keydowns (bubbling up) are ignored.
    const ordered = [...triggersRef.current.entries()].sort(([a], [b]) => a - b).map(([, element]) => element);
    const pressedTrigger = ordered.find(trigger => trigger === event.target || (event.target instanceof Node && trigger.contains(event.target)));
    if (!pressedTrigger) return;

    // Consumed even when focus cannot move (list edges, a non-clickable
    // trigger), so the key never falls through to page scroll.
    event.preventDefault();

    // Same candidates as the tab order: enabled, clickable triggers.
    const triggers = ordered.filter(trigger => !trigger.disabled && trigger.getAttribute('tabindex') !== '-1');
    const currentIndex = triggers.indexOf(pressedTrigger);
    if (triggers.length === 0 || (currentIndex === -1 && event.key !== 'Home' && event.key !== 'End')) return;

    const nextIndex = event.key === 'Home' ? 0 : event.key === 'End' ? triggers.length - 1 : event.key === forwardKey ? currentIndex + 1 : currentIndex - 1;
    triggers[nextIndex]?.focus();
  };

  return (
    <StepperContext.Provider value={contextValue}>
      <Component {...props} onKeyDown={handleKeyDown}>
        {items}
      </Component>
    </StepperContext.Provider>
  );
};
