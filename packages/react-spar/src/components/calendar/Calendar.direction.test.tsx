import { describe, expect, it } from 'vitest';

import { TakeoffSparProvider } from '../../provider';
import { render } from '../../test-utils';

import { Calendar } from './index';

const AUGUST_2026 = new Date(2026, 7, 1);
const root = (container: HTMLElement) => container.querySelector('.tk-calendar') as HTMLElement;

// The engine mirrors its keys and writes `dir` only from a prop, so Calendar
// resolves one from wherever the page's direction comes from.
describe('Calendar direction', () => {
  it('renders no dir in a left-to-right page', () => {
    const { container } = render(<Calendar defaultMonth={AUGUST_2026} />);
    expect(root(container)).not.toHaveAttribute('dir');
  });

  it("takes the provider's dir", () => {
    const { container, unmount } = render(
      <TakeoffSparProvider dir="rtl">
        <Calendar defaultMonth={AUGUST_2026} />
      </TakeoffSparProvider>,
    );
    expect(root(container)).toHaveAttribute('dir', 'rtl');
    unmount();
  });

  it('follows a dir inherited from an ancestor', () => {
    const { container } = render(
      <div dir="rtl">
        <Calendar defaultMonth={AUGUST_2026} />
      </div>,
    );
    expect(root(container)).toHaveAttribute('dir', 'rtl');
  });

  it('drops the inherited dir when the ancestor goes back to left-to-right', () => {
    const { container, rerender } = render(
      <div dir="rtl">
        <Calendar defaultMonth={AUGUST_2026} />
      </div>,
    );
    expect(root(container)).toHaveAttribute('dir', 'rtl');
    rerender(
      <div dir="ltr">
        <Calendar defaultMonth={AUGUST_2026} />
      </div>,
    );
    expect(root(container)).not.toHaveAttribute('dir');
  });

  it('lets its own dir prop win over the provider and the page', () => {
    const { container, unmount } = render(
      <TakeoffSparProvider dir="rtl">
        <div dir="rtl">
          <Calendar defaultMonth={AUGUST_2026} dir="ltr" />
        </div>
      </TakeoffSparProvider>,
    );
    expect(root(container)).toHaveAttribute('dir', 'ltr');
    unmount();
  });
});
