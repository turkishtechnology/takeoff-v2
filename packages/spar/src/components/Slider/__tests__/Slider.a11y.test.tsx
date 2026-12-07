import React from 'react';
import { render } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';
import { Slider } from '../index';

expect.extend(toHaveNoViolations);

describe('Slider accessibility', () => {
  it('has no axe violations (single and range)', async () => {
    const { container } = render(
      <>
        <Slider aria-label="Volume" defaultValue={30}>
          <Slider.Track>
            <Slider.Thumb />
          </Slider.Track>
        </Slider>
        <Slider aria-label="Price" range defaultValue={[20, 80]} name="price">
          <Slider.Track>
            <Slider.Thumb index={0} />
            <Slider.Thumb index={1} />
          </Slider.Track>
        </Slider>
      </>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
