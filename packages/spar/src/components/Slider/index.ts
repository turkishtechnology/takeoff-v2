import { Slider as SliderRoot } from './Slider';
import { SliderTrack } from './SliderTrack';
import { SliderThumb } from './SliderThumb';
export { useSliderContext } from './hooks';

const Slider = SliderRoot as typeof SliderRoot & {
  Root: typeof SliderRoot;
  Track: typeof SliderTrack;
  Thumb: typeof SliderThumb;
};

Slider.Root = SliderRoot;
Slider.Track = SliderTrack;
Slider.Thumb = SliderThumb;

export { Slider, SliderRoot, SliderTrack, SliderThumb };

export type { SliderProps, SliderOwnProps, SliderTrackProps, SliderThumbProps, SliderThumbOwnProps, SliderContextValue } from './types';
export type { SliderBounds } from './utils';
