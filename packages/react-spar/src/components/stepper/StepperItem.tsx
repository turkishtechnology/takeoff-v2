import { type ElementType, type MouseEvent, type ReactNode } from 'react';
import { StepperItem as SparStepperItem, StepperTrigger as SparStepperTrigger, useStepperContext as useSparStepperContext, useStepperItemIndex } from '@turkish-technology/spar';
import { CheckIconOutlinedRounded } from '@takeoff-icons/react/check';
import { CloseIconOutlinedRounded } from '@takeoff-icons/react/close';

import { buildSlotAttrs, composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';
import { visuallyHidden } from '../../utils';

import { StepperItemBase } from './base';
import { StepperItemProvider, useStepperContext } from './context';
import type { StepperItemProps, StepperItemSlot } from './types';

const ITEM_BOUNDARY = {};

export const StepperItem = <T extends ElementType = 'li'>(props: StepperItemProps<T>) => {
  const theme = useComponentTheme('StepperItem');
  const { mode, completedLabel, errorLabel } = useStepperContext('Stepper.Item');
  const { getStepState } = useSparStepperContext();
  const index = useStepperItemIndex();

  const { rootAttrs, rest } = composeRootAttrs<StepperItemProps, StepperItemSlot>(StepperItemBase, props as StepperItemProps<'li'>, theme, {
    stateAttrs: ({ error = false, disabled = false, isClickable = true }) => {
      const state = getStepState(index, { error, disabled, isClickable });
      return {
        'data-state': state.status,
        'data-error': error ? '' : undefined,
        'data-disabled': disabled ? '' : undefined,
        // The active step is excluded: pressing it re-emits `onStepClick` but
        // can never change the selection, which is what this hook advertises.
        'data-clickable': !state.isActive && state.isSelectable ? '' : undefined,
      };
    },
  });

  const { error = false, disabled = false, isClickable = true, indicator, as, children, ref, ...nativeProps } = rest;

  // Spar owns the step: selection gating, the press, `aria-current` /
  // `aria-disabled`, the description link and focus order. The status here
  // only picks the indicator glyph and the visually hidden status suffix.
  const { status } = getStepState(index, { error, disabled, isClickable });

  // Empty root labels drop the suffix entirely.
  const statusLabel = error ? errorLabel : status === 'completed' ? completedLabel : undefined;

  const slotLayering = {
    themeSlotProps: theme?.slotProps,
    themeClassNames: theme?.classNames,
    instanceSlotProps: props.slotProps,
    instanceClassNames: props.classNames,
  };

  const triggerSlotAttrs = buildSlotAttrs(StepperItemBase.getSlotProps('trigger'), 'trigger', slotLayering);
  const { onClick: triggerSlotOnClick, ...triggerAttrs } = triggerSlotAttrs as typeof triggerSlotAttrs & {
    onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  };
  const railAttrs = buildSlotAttrs(StepperItemBase.getSlotProps('rail'), 'rail', slotLayering);
  const indicatorAttrs = buildSlotAttrs(StepperItemBase.getSlotProps('indicator'), 'indicator', slotLayering);
  const contentAttrs = buildSlotAttrs(StepperItemBase.getSlotProps('content'), 'content', slotLayering);

  // Default indicator glyph, mirroring Core's precedence: a disabled step
  // always shows the neutral dot (recipe-painted on the empty indicator), then
  // consumer content, error/complete glyphs, and finally the basic dot. An
  // indicator render function that returns `undefined` OR `null` opts back
  // into the built-in glyphs for that status — `status === 'completed' ? null
  // : n` ("hide my own content once completed") is the natural way to write
  // that opt-out, so `null` can't be treated as "render nothing".
  const resolvedIndicator = typeof indicator === 'function' ? indicator({ status, index }) : indicator;
  let indicatorContent: ReactNode = null;
  if (!disabled) {
    if (resolvedIndicator != null) {
      indicatorContent = resolvedIndicator;
    } else if (error) {
      indicatorContent = <CloseIconOutlinedRounded />;
    } else if (status === 'completed') {
      indicatorContent = <CheckIconOutlinedRounded />;
    }
  }

  const Component = (as ?? 'li') as ElementType;

  return (
    <StepperItemProvider value={ITEM_BOUNDARY}>
      <SparStepperItem {...nativeProps} {...rootAttrs} as={Component} ref={ref} error={error} disabled={disabled} isClickable={isClickable}>
        {mode !== 'compact' && <span aria-hidden="true" {...railAttrs} />}
        {/* Spar locks type, disabled, aria-current, aria-disabled,
            aria-describedby and tabIndex after the spread, so a slotProps
            override cannot turn the trigger into a form submitter, drop it
            from the tab/arrow-key order, or sever its link to the active
            state / registered description. */}
        <SparStepperTrigger {...triggerAttrs} onClick={triggerSlotOnClick}>
          <span aria-hidden="true" {...indicatorAttrs}>
            {indicatorContent}
          </span>
          <span {...contentAttrs}>{children}</span>
          {/* The separator lives inside the text: accessible-name computation
              may join adjacent inline elements without whitespace. */}
          {statusLabel ? <span style={visuallyHidden}>{`, ${statusLabel}`}</span> : null}
        </SparStepperTrigger>
      </SparStepperItem>
    </StepperItemProvider>
  );
};

StepperItem.displayName = 'Stepper.Item';
