import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe, toHaveNoViolations } from 'jest-axe';
import { Tour, TourClose, TourContent, TourDescription, TourNext, TourOverlay, TourPrev, TourStep, TourTitle } from '../index';

expect.extend(toHaveNoViolations);

describe('Tour accessibility', () => {
  it('has no a11y violations on a targeted and a centered step', async () => {
    const user = userEvent.setup();
    render(
      <main>
        <button type="button" id="search">
          Search flights
        </button>
        <Tour defaultOpen>
          <TourOverlay />
          <TourStep target="#search">
            <TourContent>
              <TourTitle>Search</TourTitle>
              <TourDescription>Find a flight here.</TourDescription>
              <TourNext>Next</TourNext>
              <TourClose>Skip</TourClose>
            </TourContent>
          </TourStep>
          <TourStep>
            <TourContent>
              <TourTitle>Done</TourTitle>
              <TourDescription>That is all.</TourDescription>
              <TourPrev>Back</TourPrev>
              <TourNext>Finish</TourNext>
            </TourContent>
          </TourStep>
        </Tour>
      </main>,
    );

    expect(await axe(document.body)).toHaveNoViolations();
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByRole('dialog', { name: 'Done' })).toHaveAccessibleDescription('That is all.');
    expect(await axe(document.body)).toHaveNoViolations();
  });
});
