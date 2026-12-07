import { createComponentBase } from '../../core';

import type { SplitButtonActionProps, SplitButtonContentProps, SplitButtonProps, SplitButtonTriggerProps } from './types';

// @archetype react-enhancement — a `role="group"` div; Spar has no split-button
// primitive. It hosts Spar DropdownMenu's state for the trigger and content.
export const SplitButtonBase = createComponentBase<SplitButtonProps, 'root'>({
  name: 'SplitButton',
  slots: ['root'] as const,
  classes: { root: 'tk-split-button' },
});

// @archetype inherited — renders react-spar Button (Spar Button underneath).
export const SplitButtonActionBase = createComponentBase<SplitButtonActionProps, 'root'>({
  name: 'SplitButtonAction',
  slots: ['root'] as const,
  classes: { root: 'tk-split-button-action' },
});

// @archetype inherited — wraps Spar DropdownMenuTrigger, rendered as react-spar Button.
export const SplitButtonTriggerBase = createComponentBase<SplitButtonTriggerProps, 'root'>({
  name: 'SplitButtonTrigger',
  slots: ['root'] as const,
  classes: { root: 'tk-split-button-trigger' },
});

// @archetype inherited — wraps Spar DropdownMenuContent.
export const SplitButtonContentBase = createComponentBase<SplitButtonContentProps, 'root'>({
  name: 'SplitButtonContent',
  slots: ['root'] as const,
  classes: { root: 'tk-split-button-content' },
});
