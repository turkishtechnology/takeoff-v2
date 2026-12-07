import { Tour as TourRoot } from './Tour';
import { TourStep } from './TourStep';
import { TourOverlay } from './TourOverlay';
import { TourContent } from './TourContent';
import { TourTitle } from './TourTitle';
import { TourDescription } from './TourDescription';
import { TourNext } from './TourNext';
import { TourPrev } from './TourPrev';
import { TourClose } from './TourClose';
import { TourArrow } from './TourArrow';
export { useTourContext, useTourStepContext } from './hooks';

const Tour = TourRoot as typeof TourRoot & {
  Root: typeof TourRoot;
  Step: typeof TourStep;
  Overlay: typeof TourOverlay;
  Content: typeof TourContent;
  Title: typeof TourTitle;
  Description: typeof TourDescription;
  Next: typeof TourNext;
  Prev: typeof TourPrev;
  Close: typeof TourClose;
  Arrow: typeof TourArrow;
};

Tour.Root = TourRoot;
Tour.Step = TourStep;
Tour.Overlay = TourOverlay;
Tour.Content = TourContent;
Tour.Title = TourTitle;
Tour.Description = TourDescription;
Tour.Next = TourNext;
Tour.Prev = TourPrev;
Tour.Close = TourClose;
Tour.Arrow = TourArrow;

export { Tour, TourRoot, TourStep, TourOverlay, TourContent, TourTitle, TourDescription, TourNext, TourPrev, TourClose, TourArrow };

export type {
  TourProps,
  TourStepProps,
  TourTarget,
  TourCloseReason,
  TourOverlayProps,
  TourContentProps,
  TourTitleProps,
  TourDescriptionProps,
  TourNextProps,
  TourPrevProps,
  TourCloseProps,
  TourArrowProps,
  TourNavigationRenderProps,
  TourContextValue,
  TourStepContextValue,
} from './types';
