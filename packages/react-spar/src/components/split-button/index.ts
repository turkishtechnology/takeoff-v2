import { DropdownGroup } from '../dropdown/DropdownGroup';
import { DropdownItem } from '../dropdown/DropdownItem';
import { DropdownLabel } from '../dropdown/DropdownLabel';
import { DropdownSeparator } from '../dropdown/DropdownSeparator';
import { DropdownViewport } from '../dropdown/DropdownViewport';

import { SplitButton as SplitButtonRoot } from './SplitButton';
import { SplitButtonAction } from './SplitButtonAction';
import { SplitButtonContent } from './SplitButtonContent';
import { SplitButtonTrigger } from './SplitButtonTrigger';

// The item parts are Dropdown's: same components, classes and theme keys, so
// the item recipe and any item theme override apply to every menu.
const SplitButton = Object.assign(SplitButtonRoot, {
  Action: SplitButtonAction,
  Trigger: SplitButtonTrigger,
  Content: SplitButtonContent,
  Viewport: DropdownViewport,
  Item: DropdownItem,
  Group: DropdownGroup,
  Label: DropdownLabel,
  Separator: DropdownSeparator,
});

export { SplitButton };

export type {
  SplitButtonActionProps,
  SplitButtonAppearance,
  SplitButtonContentProps,
  SplitButtonGroupProps,
  SplitButtonItemProps,
  SplitButtonLabelProps,
  SplitButtonProps,
  SplitButtonSeparatorProps,
  SplitButtonSize,
  SplitButtonTriggerProps,
  SplitButtonType,
  SplitButtonVariant,
  SplitButtonViewportProps,
} from './types';
