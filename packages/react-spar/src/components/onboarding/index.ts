import { Onboarding as OnboardingRoot } from './Onboarding';
import { OnboardingActions } from './OnboardingActions';
import { OnboardingArrow } from './OnboardingArrow';
import { OnboardingBody } from './OnboardingBody';
import { OnboardingClose } from './OnboardingClose';
import { OnboardingContent } from './OnboardingContent';
import { OnboardingDescription } from './OnboardingDescription';
import { OnboardingFooter } from './OnboardingFooter';
import { OnboardingHeader } from './OnboardingHeader';
import { OnboardingIcon } from './OnboardingIcon';
import { OnboardingMedia } from './OnboardingMedia';
import { OnboardingNext } from './OnboardingNext';
import { OnboardingOverlay } from './OnboardingOverlay';
import { OnboardingPrev } from './OnboardingPrev';
import { OnboardingProgress } from './OnboardingProgress';
import { OnboardingStep } from './OnboardingStep';
import { OnboardingTitle } from './OnboardingTitle';

const Onboarding = Object.assign(OnboardingRoot, {
  Step: OnboardingStep,
  Overlay: OnboardingOverlay,
  Content: OnboardingContent,
  Arrow: OnboardingArrow,
  Header: OnboardingHeader,
  Icon: OnboardingIcon,
  Title: OnboardingTitle,
  Close: OnboardingClose,
  Body: OnboardingBody,
  Media: OnboardingMedia,
  Description: OnboardingDescription,
  Footer: OnboardingFooter,
  Progress: OnboardingProgress,
  Actions: OnboardingActions,
  Prev: OnboardingPrev,
  Next: OnboardingNext,
});

export { Onboarding };

export type {
  OnboardingActionsProps,
  OnboardingArrowProps,
  OnboardingBodyProps,
  OnboardingCloseProps,
  OnboardingContentProps,
  OnboardingDescriptionProps,
  OnboardingFooterProps,
  OnboardingFooterType,
  OnboardingHeaderProps,
  OnboardingHeaderType,
  OnboardingIconProps,
  OnboardingLabels,
  OnboardingMediaProps,
  OnboardingNextProps,
  OnboardingOverlayProps,
  OnboardingPrevProps,
  OnboardingProgressProps,
  OnboardingProgressType,
  OnboardingProps,
  OnboardingStepProps,
  OnboardingTitleProps,
  OnboardingType,
} from './types';
