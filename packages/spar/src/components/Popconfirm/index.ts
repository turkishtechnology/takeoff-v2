import { Popconfirm as PopconfirmRoot } from './Popconfirm';
import { PopconfirmContent } from './PopconfirmContent';
import { PopconfirmTitle } from './PopconfirmTitle';
import { PopconfirmDescription } from './PopconfirmDescription';
import { PopconfirmConfirm } from './PopconfirmConfirm';
import { PopconfirmCancel } from './PopconfirmCancel';
// Opening and the pointer are Popover's: the same parts, under the popconfirm's names.
import { PopoverTrigger as PopconfirmTrigger } from '../Popover/PopoverTrigger';
import { PopoverArrow as PopconfirmArrow } from '../Popover/PopoverArrow';
export { usePopconfirmContext } from './hooks';

const Popconfirm = PopconfirmRoot as typeof PopconfirmRoot & {
  Root: typeof PopconfirmRoot;
  Trigger: typeof PopconfirmTrigger;
  Content: typeof PopconfirmContent;
  Title: typeof PopconfirmTitle;
  Description: typeof PopconfirmDescription;
  Confirm: typeof PopconfirmConfirm;
  Cancel: typeof PopconfirmCancel;
  Arrow: typeof PopconfirmArrow;
};

Popconfirm.Root = PopconfirmRoot;
Popconfirm.Trigger = PopconfirmTrigger;
Popconfirm.Content = PopconfirmContent;
Popconfirm.Title = PopconfirmTitle;
Popconfirm.Description = PopconfirmDescription;
Popconfirm.Confirm = PopconfirmConfirm;
Popconfirm.Cancel = PopconfirmCancel;
Popconfirm.Arrow = PopconfirmArrow;

export { Popconfirm, PopconfirmRoot, PopconfirmTrigger, PopconfirmContent, PopconfirmTitle, PopconfirmDescription, PopconfirmConfirm, PopconfirmCancel, PopconfirmArrow };

export type {
  PopconfirmProps,
  PopconfirmTriggerProps,
  PopconfirmContentOwnProps,
  PopconfirmContentProps,
  PopconfirmTitleProps,
  PopconfirmDescriptionProps,
  PopconfirmActionOwnProps,
  PopconfirmActionRenderProps,
  PopconfirmConfirmProps,
  PopconfirmCancelProps,
  PopconfirmContextValue,
} from './types';
