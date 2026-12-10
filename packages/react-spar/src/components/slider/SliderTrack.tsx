import { SliderTrack as SparSliderTrack } from '@turkish-technology/spar';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { SliderTrackBase } from './base';
import { useSliderContext } from './context';
import { SliderRange } from './SliderRange';
import { SliderThumb } from './SliderThumb';
import type { SliderTrackProps } from './types';

export const SliderTrack = (props: SliderTrackProps) => {
  const theme = useComponentTheme('SliderTrack');
  const { values } = useSliderContext('Slider.Track');

  const { rootAttrs, rest } = composeRootAttrs(SliderTrackBase, props, theme);
  const { children, ref, ...nativeProps } = rest;

  // Spar owns press-to-seek: the rail grabs whichever movable thumb sits
  // closest to the press and starts dragging it.
  return (
    <SparSliderTrack {...nativeProps} {...rootAttrs} ref={ref}>
      {children ?? (
        <>
          <SliderRange />
          {values.map((_, index) => (
            <SliderThumb key={index} index={index} />
          ))}
        </>
      )}
    </SparSliderTrack>
  );
};

SliderTrack.displayName = 'Slider.Track';
