import type { ElementType, ReactNode } from 'react';
import type { PolymorphicProps } from '../../types';
import type { ButtonOwnProps } from '../Button/types';
import type { PopoverContentOwnProps, PopoverProps, PopoverTriggerProps } from '../Popover/types';

/**
 * Props for Popconfirm component
 * @remarks A Popover that asks the user to confirm an action. Open state, focus, Escape and
 * outside dismissal are Popover's; the root adds the confirm / cancel actions and the pending
 * state of an async `onConfirm`.
 */
export interface PopconfirmProps extends Omit<PopoverProps, 'modal' | 'id' | 'children'> {
  /**
   * Base id for ARIA wiring. When omitted one is generated. Derived ids: `${id}-content` (the
   * panel, the trigger's `aria-controls`), `${id}-title` and `${id}-description`.
   */
  id?: string;

  /**
   * The trigger and the content.
   */
  children?: ReactNode;

  /**
   * Called when the user confirms (`PopconfirmConfirm`). When it returns a promise the popconfirm
   * stays open and `isPending` is `true` until the promise settles: it closes when the promise
   * resolves and stays open when it rejects (the rejection is handled; report errors from inside
   * `onConfirm`). A synchronous return closes it at once.
   */
  onConfirm?: () => void | PromiseLike<unknown>;

  /**
   * Called when the user cancels (`PopconfirmCancel`), before the popconfirm closes. Escape and
   * outside dismissal are not a cancel: they only report `onOpenChange(false)`.
   */
  onCancel?: () => void;
}

/**
 * Props for PopconfirmTrigger component (PopoverTrigger)
 */
export type PopconfirmTriggerProps<T extends ElementType = 'button'> = PopoverTriggerProps<T>;

/**
 * Own props for PopconfirmContent component. Same as PopoverContent's, without `trapFocus`: a
 * popconfirm is a non-modal confirmation.
 */
export type PopconfirmContentOwnProps = Omit<PopoverContentOwnProps, 'trapFocus'>;

/**
 * Props for PopconfirmContent component
 * @remarks PopoverContent with `role="alertdialog"`, named by `PopconfirmTitle` and described by
 * `PopconfirmDescription` when they are rendered. Without a title, name it with `aria-label`.
 */
export type PopconfirmContentProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T, PopconfirmContentOwnProps>;

/**
 * Props for PopconfirmTitle component
 * @remarks The question. Its id labels the content.
 */
export type PopconfirmTitleProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T>;

/**
 * Props for PopconfirmDescription component
 * @remarks Optional detail. Its id describes the content.
 */
export type PopconfirmDescriptionProps<T extends ElementType = 'p'> = PolymorphicProps<'p', T>;

/**
 * Render props provided to PopconfirmConfirm / PopconfirmCancel children functions
 */
export interface PopconfirmActionRenderProps {
  /** Whether an async `onConfirm` is in flight */
  isPending: boolean;
}

/**
 * Own props for PopconfirmConfirm and PopconfirmCancel
 */
export interface PopconfirmActionOwnProps extends Omit<ButtonOwnProps, 'isLoading' | 'isPressed' | 'defaultPressed' | 'onPressedChange'> {
  /**
   * Children content or render function receiving `{ isPending }`
   */
  children?: ReactNode | ((state: PopconfirmActionRenderProps) => ReactNode);
}

/**
 * Props for PopconfirmConfirm component
 * @remarks Runs `onConfirm`. A consumer `onClick` runs first; `event.preventDefault()` vetoes the
 * confirm. While an async confirm is pending it is `isLoading` (inert, `aria-busy`).
 */
export type PopconfirmConfirmProps<T extends ElementType = 'button'> = PolymorphicProps<'button', T, PopconfirmActionOwnProps>;

/**
 * Props for PopconfirmCancel component
 * @remarks Runs `onCancel` and closes. A consumer `onClick` runs first; `event.preventDefault()`
 * vetoes the cancel.
 */
export type PopconfirmCancelProps<T extends ElementType = 'button'> = PolymorphicProps<'button', T, PopconfirmActionOwnProps>;

/**
 * Context value shared by the Popconfirm parts. Exposed through `usePopconfirmContext` so a
 * styled layer can wire its own buttons to the same actions.
 */
export interface PopconfirmContextValue {
  /** Whether the popconfirm is open */
  isOpen: boolean;
  /** Whether an async `onConfirm` is in flight */
  isPending: boolean;
  /** Runs `onConfirm`; closes now, or when its promise resolves. Ignored while pending. */
  confirm: () => void;
  /** Runs `onCancel` and closes. */
  cancel: () => void;
  /** Id of the title (`${id}-title`) */
  titleId: string;
  /** Id of the description (`${id}-description`) */
  descriptionId: string;
  /** Whether a PopconfirmTitle is mounted (it labels the content) */
  hasTitle: boolean;
  /** Whether a PopconfirmDescription is mounted (it describes the content) */
  hasDescription: boolean;
  /** @internal Title registration */
  registerTitle: () => () => void;
  /** @internal Description registration */
  registerDescription: () => () => void;
}
