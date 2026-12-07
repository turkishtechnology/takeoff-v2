import { Popconfirm as PopconfirmRoot } from './Popconfirm';
import { PopconfirmActions } from './PopconfirmActions';
import { PopconfirmArrow } from './PopconfirmArrow';
import { PopconfirmCancel } from './PopconfirmCancel';
import { PopconfirmConfirm } from './PopconfirmConfirm';
import { PopconfirmContent } from './PopconfirmContent';
import { PopconfirmDescription } from './PopconfirmDescription';
import { PopconfirmIcon } from './PopconfirmIcon';
import { PopconfirmTitle } from './PopconfirmTitle';
import { PopconfirmTrigger } from './PopconfirmTrigger';

const Popconfirm = Object.assign(PopconfirmRoot, {
  Trigger: PopconfirmTrigger,
  Content: PopconfirmContent,
  Icon: PopconfirmIcon,
  Title: PopconfirmTitle,
  Description: PopconfirmDescription,
  Actions: PopconfirmActions,
  Cancel: PopconfirmCancel,
  Confirm: PopconfirmConfirm,
  Arrow: PopconfirmArrow,
});

export { Popconfirm };

export type {
  PopconfirmActionRenderProps,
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
  PopconfirmProps,
  PopconfirmTitleProps,
  PopconfirmTitleSlot,
  PopconfirmTriggerProps,
  PopconfirmTriggerSlot,
  PopconfirmVariant,
} from './types';
