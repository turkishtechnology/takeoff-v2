import { createComponentBase } from '../../core';

import type {
  PopconfirmActionsProps,
  PopconfirmActionsSlot,
  PopconfirmArrowProps,
  PopconfirmArrowSlot,
  PopconfirmCancelProps,
  PopconfirmCancelSlot,
  PopconfirmConfirmProps,
  PopconfirmConfirmSlot,
  PopconfirmContentProps,
  PopconfirmContentSlot,
  PopconfirmDescriptionProps,
  PopconfirmDescriptionSlot,
  PopconfirmIconProps,
  PopconfirmIconSlot,
  PopconfirmTitleProps,
  PopconfirmTitleSlot,
  PopconfirmTriggerProps,
  PopconfirmTriggerSlot,
} from './types';

// @archetype inherited — wraps SparPopconfirm.Trigger (Popover's trigger)
export const PopconfirmTriggerBase = createComponentBase<PopconfirmTriggerProps, PopconfirmTriggerSlot>({
  name: 'PopconfirmTrigger',
  slots: ['root'] as const,
  classes: { root: 'tk-popconfirm-trigger' },
});

// @archetype inherited — wraps SparPopconfirm.Content (alertdialog). Re-emits
// `data-variant`; Spar emits `data-state` / `data-side` / `data-align`.
export const PopconfirmContentBase = createComponentBase<PopconfirmContentProps, PopconfirmContentSlot>({
  name: 'PopconfirmContent',
  slots: ['root'] as const,
  classes: { root: 'tk-popconfirm-content' },
});

// @archetype react-enhancement — no upstream equivalent (decorative, aria-hidden)
export const PopconfirmIconBase = createComponentBase<PopconfirmIconProps, PopconfirmIconSlot>({
  name: 'PopconfirmIcon',
  slots: ['root'] as const,
  classes: { root: 'tk-popconfirm-icon' },
});

// @archetype inherited — wraps SparPopconfirm.Title (labels the content)
export const PopconfirmTitleBase = createComponentBase<PopconfirmTitleProps, PopconfirmTitleSlot>({
  name: 'PopconfirmTitle',
  slots: ['root'] as const,
  classes: { root: 'tk-popconfirm-title' },
});

// @archetype inherited — wraps SparPopconfirm.Description (describes the content)
export const PopconfirmDescriptionBase = createComponentBase<PopconfirmDescriptionProps, PopconfirmDescriptionSlot>({
  name: 'PopconfirmDescription',
  slots: ['root'] as const,
  classes: { root: 'tk-popconfirm-description' },
});

// @archetype react-enhancement — no upstream equivalent (the button group row)
export const PopconfirmActionsBase = createComponentBase<PopconfirmActionsProps, PopconfirmActionsSlot>({
  name: 'PopconfirmActions',
  slots: ['root'] as const,
  classes: { root: 'tk-popconfirm-actions' },
});

// @archetype bypass — renders the Takeoff `Button` wired to Spar's
// `usePopconfirmContext().cancel` instead of SparPopconfirm.Cancel. @bypass
// Rendering the Spar part `as={Button}` nests two Spar Buttons: the outer one
// treats the Takeoff Button as a non-native element (adds `role="button"`,
// `tabIndex`, drops native `disabled`). Behaviour stays Spar's (cancel()).
export const PopconfirmCancelBase = createComponentBase<PopconfirmCancelProps, PopconfirmCancelSlot>({
  name: 'PopconfirmCancel',
  slots: ['root'] as const,
  classes: { root: 'tk-popconfirm-cancel' },
});

// @archetype bypass — renders the Takeoff `Button` wired to Spar's
// `usePopconfirmContext().confirm` / `isPending` instead of
// SparPopconfirm.Confirm. @bypass Same reason as Cancel; confirm(), the async
// pending state and stale-promise handling stay Spar's.
export const PopconfirmConfirmBase = createComponentBase<PopconfirmConfirmProps, PopconfirmConfirmSlot>({
  name: 'PopconfirmConfirm',
  slots: ['root'] as const,
  classes: { root: 'tk-popconfirm-confirm' },
});

// @archetype inherited — wraps SparPopconfirm.Arrow (Popover's arrow)
export const PopconfirmArrowBase = createComponentBase<PopconfirmArrowProps, PopconfirmArrowSlot>({
  name: 'PopconfirmArrow',
  slots: ['root'] as const,
  classes: { root: 'tk-popconfirm-arrow' },
});
