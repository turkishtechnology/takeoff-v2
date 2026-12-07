import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useRef, useState, type ReactNode } from 'react';
import { Tour, TourArrow, TourClose, TourContent, TourDescription, TourNext, TourOverlay, TourPrev, TourStep, TourTitle, useTourContext, type TourProps, type TourTarget } from '../index';
import { getTourOverlayPath } from '../TourOverlay';
import { resolveTourTarget } from '../TourStep';

const StepCard = ({ title }: { title: string }) => (
  <TourContent data-testid="content">
    <TourArrow data-testid="arrow" />
    <TourTitle>{title}</TourTitle>
    <TourDescription>{`${title} description`}</TourDescription>
    <TourPrev>Back</TourPrev>
    <TourNext>{({ isLast }) => (isLast ? 'Finish' : 'Next')}</TourNext>
    <TourClose aria-label="Close tour">×</TourClose>
  </TourContent>
);

const renderTour = (props: Partial<TourProps> = {}, extra?: ReactNode) =>
  render(
    <>
      <button type="button" id="first-target">
        First target
      </button>
      <div id="second-target">Second target</div>
      <Tour id="tour" defaultOpen {...props}>
        <TourOverlay data-testid="overlay" />
        <TourStep target="#first-target">
          <StepCard title="One" />
        </TourStep>
        <TourStep target="#second-target" side="right">
          <StepCard title="Two" />
        </TourStep>
        <TourStep>
          <StepCard title="Three" />
        </TourStep>
        {extra}
      </Tour>
    </>,
  );

// jsdom lays nothing out: every rect is 0×0 at the origin, which Floating UI's
// `hide` middleware reads as a hidden reference. Give elements a visible box.
const visibleRect = { top: 100, left: 100, bottom: 140, right: 220, width: 120, height: 40, x: 100, y: 100, toJSON: () => ({}) } as DOMRect;
let originalRect: typeof Element.prototype.getBoundingClientRect;
beforeEach(() => {
  originalRect = Element.prototype.getBoundingClientRect;
  Element.prototype.getBoundingClientRect = function (this: Element) {
    return this.id.endsWith('-target') ? visibleRect : originalRect.call(this);
  };
});
afterEach(() => {
  Element.prototype.getBoundingClientRect = originalRect;
});

describe('Tour', () => {
  it('renders nothing while closed', () => {
    renderTour({ defaultOpen: false });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.queryByTestId('overlay')).not.toBeInTheDocument();
  });

  it('renders the active step as a labelled, described modal dialog', () => {
    renderTour();
    const dialog = screen.getByRole('dialog', { name: 'One' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAttribute('aria-describedby', 'tour-step-0-description');
    expect(screen.getByText('One description')).toHaveAttribute('id', 'tour-step-0-description');
    expect(screen.getByText('One')).toHaveAttribute('id', 'tour-step-0-title');
    expect(screen.queryByText('Two')).not.toBeInTheDocument();
  });

  it('is not aria-modal when modal is false', () => {
    renderTour({ modal: false });
    expect(screen.getByRole('dialog')).not.toHaveAttribute('aria-modal');
  });

  it('places the content next to the target and centers a step without one', async () => {
    const user = userEvent.setup();
    renderTour();
    const first = screen.getByTestId('content');
    expect(first).toHaveAttribute('data-placement', 'bottom');
    expect(first).toHaveAttribute('data-side', 'bottom');
    expect(first).toHaveAttribute('data-align', 'center');

    await user.click(screen.getByRole('button', { name: 'Next' }));
    await user.click(screen.getByRole('button', { name: 'Next' }));

    const centered = screen.getByTestId('content');
    expect(centered).toHaveAttribute('data-placement', 'center');
    expect(centered).not.toHaveAttribute('data-side');
    expect(centered.style.position).toBe('fixed');
    expect(centered.style.transform).toBe('translate(-50%, -50%)');
    expect(screen.queryByTestId('arrow')).not.toBeInTheDocument();
  });

  it('renders the arrow on a step with a target', () => {
    renderTour();
    expect(screen.getByTestId('arrow')).toHaveAttribute('aria-hidden', 'true');
  });

  it('centers a step whose selector matches nothing', () => {
    render(
      <Tour defaultOpen>
        <TourStep target="#missing">
          <StepCard title="Lost" />
        </TourStep>
      </Tour>,
    );
    expect(screen.getByTestId('content')).toHaveAttribute('data-placement', 'center');
  });

  it('moves through the steps with Next and Prev and finishes on the last one', async () => {
    const user = userEvent.setup();
    const onActiveChange = jest.fn();
    const onFinish = jest.fn();
    const onOpenChange = jest.fn();
    renderTour({ onActiveChange, onFinish, onOpenChange });

    expect(screen.queryByRole('button', { name: 'Back' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(onActiveChange).toHaveBeenLastCalledWith(1);
    expect(screen.getByRole('dialog', { name: 'Two' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Back' }));
    expect(onActiveChange).toHaveBeenLastCalledWith(0);
    expect(screen.getByRole('dialog', { name: 'One' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Next' }));
    await user.click(screen.getByRole('button', { name: 'Next' }));
    const finish = screen.getByRole('button', { name: 'Finish' });
    expect(finish).toHaveAttribute('data-last', '');

    await user.click(finish);
    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenCalledWith(false, 'finish');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('closes with reason "close" from TourClose', async () => {
    const user = userEvent.setup();
    const onOpenChange = jest.fn();
    renderTour({ onOpenChange });
    await user.click(screen.getByRole('button', { name: 'Close tour' }));
    expect(onOpenChange).toHaveBeenCalledWith(false, 'close');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('lets a button onClick veto its action with preventDefault', async () => {
    const user = userEvent.setup();
    const onActiveChange = jest.fn();
    render(
      <Tour defaultOpen onActiveChange={onActiveChange}>
        <TourStep>
          <TourContent>
            <TourTitle>Only</TourTitle>
            <TourNext onClick={event => event.preventDefault()}>Next</TourNext>
            <TourClose onClick={event => event.preventDefault()}>Close</TourClose>
          </TourContent>
        </TourStep>
        <TourStep>
          <TourContent>
            <TourTitle>Second</TourTitle>
            <TourPrev onClick={event => event.preventDefault()}>Back</TourPrev>
          </TourContent>
        </TourStep>
      </Tour>,
    );
    await user.click(screen.getByRole('button', { name: 'Next' }));
    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(onActiveChange).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog', { name: 'Only' })).toBeInTheDocument();
  });

  it('closes on Escape with reason "escape" unless prevented or disabled', async () => {
    const user = userEvent.setup();
    const onOpenChange = jest.fn();
    const { unmount } = renderTour({ onOpenChange, closeOnEscape: false });
    await user.keyboard('{Escape}');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    unmount();

    renderTour({ onOpenChange });
    await user.keyboard('{Escape}');
    expect(onOpenChange).toHaveBeenCalledWith(false, 'escape');
  });

  it('keeps the tour open when onEscapeKeyDown prevents default', async () => {
    const user = userEvent.setup();
    render(
      <Tour defaultOpen>
        <TourStep>
          <TourContent onEscapeKeyDown={event => event.preventDefault()}>
            <TourTitle>Stay</TourTitle>
          </TourContent>
        </TourStep>
      </Tour>,
    );
    await user.keyboard('{Escape}');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('navigates with the arrow keys inside the content but never finishes', async () => {
    const user = userEvent.setup();
    const onFinish = jest.fn();
    renderTour({ onFinish });
    expect(screen.getByRole('dialog')).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('dialog', { name: 'Two' })).toBeInTheDocument();
    await user.keyboard('{ArrowRight}{ArrowRight}');
    expect(screen.getByRole('dialog', { name: 'Three' })).toBeInTheDocument();
    expect(onFinish).not.toHaveBeenCalled();
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('dialog', { name: 'Two' })).toBeInTheDocument();
  });

  it('ignores arrow keys when keyboardNavigation is off or focus is in a text field', async () => {
    const user = userEvent.setup();
    const { unmount } = renderTour({ keyboardNavigation: false });
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('dialog', { name: 'One' })).toBeInTheDocument();
    unmount();

    render(
      <Tour defaultOpen>
        <TourStep>
          <TourContent>
            <TourTitle>Form</TourTitle>
            <input aria-label="Name" />
          </TourContent>
        </TourStep>
        <TourStep>
          <TourContent>
            <TourTitle>After</TourTitle>
          </TourContent>
        </TourStep>
      </Tour>,
    );
    await user.click(screen.getByRole('textbox', { name: 'Name' }));
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('dialog', { name: 'Form' })).toBeInTheDocument();
  });

  it('calls a consumer onKeyDown first and respects its preventDefault', async () => {
    const user = userEvent.setup();
    const onKeyDown = jest.fn(event => event.preventDefault());
    render(
      <Tour defaultOpen>
        <TourStep>
          <TourContent onKeyDown={onKeyDown}>
            <TourTitle>A</TourTitle>
          </TourContent>
        </TourStep>
        <TourStep>
          <TourContent>
            <TourTitle>B</TourTitle>
          </TourContent>
        </TourStep>
      </Tour>,
    );
    await user.keyboard('{ArrowRight}');
    expect(onKeyDown).toHaveBeenCalled();
    expect(screen.getByRole('dialog', { name: 'A' })).toBeInTheDocument();
  });

  it('focuses the content on every step unless onOpenAutoFocus prevents it', async () => {
    const user = userEvent.setup();
    renderTour();
    expect(screen.getByRole('dialog', { name: 'One' })).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByRole('dialog', { name: 'Two' })).toHaveFocus();
  });

  it('skips the auto focus when onOpenAutoFocus prevents default', () => {
    render(
      <Tour defaultOpen>
        <TourStep>
          <TourContent onOpenAutoFocus={event => event.preventDefault()}>
            <TourTitle>No focus</TourTitle>
          </TourContent>
        </TourStep>
      </Tour>,
    );
    expect(screen.getByRole('dialog')).not.toHaveFocus();
  });

  it('traps Tab inside a modal tour', async () => {
    const user = userEvent.setup();
    renderTour();
    await user.click(screen.getByRole('button', { name: 'Next' }));
    const back = screen.getByRole('button', { name: 'Back' });
    const close = screen.getByRole('button', { name: 'Close tour' });
    close.focus();
    await user.tab();
    expect(back).toHaveFocus();
  });

  it('restores focus to the previously focused element when it closes', async () => {
    const user = userEvent.setup();
    const Harness = () => {
      const [open, setOpen] = useState(false);
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>
            Start
          </button>
          <Tour open={open} onOpenChange={setOpen}>
            <TourStep>
              <StepCard title="Solo" />
            </TourStep>
          </Tour>
        </>
      );
    };
    render(<Harness />);
    await user.click(screen.getByRole('button', { name: 'Start' }));
    expect(screen.getByRole('dialog')).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'Finish' }));
    expect(screen.getByRole('button', { name: 'Start' })).toHaveFocus();
  });

  it('supports a controlled active step', async () => {
    const user = userEvent.setup();
    const onActiveChange = jest.fn();
    const { rerender } = render(
      <Tour defaultOpen active={1} onActiveChange={onActiveChange}>
        <TourStep>
          <StepCard title="A" />
        </TourStep>
        <TourStep>
          <StepCard title="B" />
        </TourStep>
        <TourStep>
          <StepCard title="C" />
        </TourStep>
      </Tour>,
    );
    expect(screen.getByRole('dialog', { name: 'B' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(onActiveChange).toHaveBeenCalledWith(2);
    expect(screen.getByRole('dialog', { name: 'B' })).toBeInTheDocument();

    rerender(
      <Tour defaultOpen active={2} onActiveChange={onActiveChange}>
        <TourStep>
          <StepCard title="A" />
        </TourStep>
        <TourStep>
          <StepCard title="B" />
        </TourStep>
        <TourStep>
          <StepCard title="C" />
        </TourStep>
      </Tour>,
    );
    expect(screen.getByRole('dialog', { name: 'C' })).toBeInTheDocument();
  });

  it('clamps an out-of-range active index to the last step', () => {
    render(
      <Tour defaultOpen active={9}>
        <TourStep>
          <StepCard title="A" />
        </TourStep>
        <TourStep>
          <StepCard title="B" />
        </TourStep>
      </Tour>,
    );
    expect(screen.getByRole('dialog', { name: 'B' })).toBeInTheDocument();
  });

  it('supports a controlled open state and restarts an uncontrolled tour on reopen', async () => {
    const user = userEvent.setup();
    const Harness = () => {
      const [open, setOpen] = useState(true);
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>
            Restart
          </button>
          <Tour open={open} onOpenChange={setOpen} defaultActive={0}>
            <TourStep>
              <StepCard title="A" />
            </TourStep>
            <TourStep>
              <StepCard title="B" />
            </TourStep>
          </Tour>
        </>
      );
    };
    render(<Harness />);
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByRole('dialog', { name: 'B' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Close tour' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Restart' }));
    expect(screen.getByRole('dialog', { name: 'A' })).toBeInTheDocument();
  });

  it('exposes state and actions through useTourContext', async () => {
    const user = userEvent.setup();
    const Status = () => {
      const { active, count, isOpen, goTo, open, close } = useTourContext();
      return (
        <div>
          <span data-testid="status">{`${isOpen ? 'open' : 'closed'} ${active + 1}/${count}`}</span>
          <button type="button" onClick={() => goTo(2)}>
            Jump
          </button>
          <button type="button" onClick={() => goTo(-4)}>
            Jump low
          </button>
          <button type="button" onClick={open}>
            Open
          </button>
          <button type="button" onClick={() => close()}>
            Close all
          </button>
        </div>
      );
    };
    const onOpenChange = jest.fn();
    render(
      <Tour onOpenChange={onOpenChange} modal={false}>
        <Status />
        <TourStep>
          <StepCard title="A" />
        </TourStep>
        <TourStep>
          <StepCard title="B" />
        </TourStep>
        <TourStep>
          <StepCard title="C" />
        </TourStep>
      </Tour>,
    );
    expect(screen.getByTestId('status')).toHaveTextContent('closed 1/3');
    await user.click(screen.getByRole('button', { name: 'Open' }));
    expect(onOpenChange).toHaveBeenLastCalledWith(true, undefined);
    await user.click(screen.getByRole('button', { name: 'Jump' }));
    expect(screen.getByTestId('status')).toHaveTextContent('open 3/3');
    await user.click(screen.getByRole('button', { name: 'Jump low' }));
    expect(screen.getByTestId('status')).toHaveTextContent('open 1/3');
    await user.click(screen.getByRole('button', { name: 'Close all' }));
    expect(onOpenChange).toHaveBeenLastCalledWith(false, 'programmatic');
  });

  it('throws when parts are used outside their parents', () => {
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<TourStep />)).toThrow('Tour components must be used within a Tour');
    expect(() =>
      render(
        <Tour>
          <TourContent />
        </Tour>,
      ),
    ).toThrow('TourContent must be used within a TourStep');
    spy.mockRestore();
  });

  it('supports the compound aliases', () => {
    expect(Tour.Root).toBe(Tour);
    expect(Tour.Step).toBe(TourStep);
    expect(Tour.Overlay).toBe(TourOverlay);
    expect(Tour.Content).toBe(TourContent);
    expect(Tour.Title).toBe(TourTitle);
    expect(Tour.Description).toBe(TourDescription);
    expect(Tour.Next).toBe(TourNext);
    expect(Tour.Prev).toBe(TourPrev);
    expect(Tour.Close).toBe(TourClose);
    expect(Tour.Arrow).toBe(TourArrow);
  });
});

describe('TourStep targets', () => {
  it('resolves selectors, elements, refs and functions', () => {
    const element = document.createElement('div');
    element.id = 'resolvable';
    document.body.appendChild(element);
    expect(resolveTourTarget('#resolvable')).toBe(element);
    expect(resolveTourTarget(element)).toBe(element);
    expect(resolveTourTarget({ current: element })).toBe(element);
    expect(resolveTourTarget(() => element)).toBe(element);
    expect(resolveTourTarget(() => null)).toBeNull();
    expect(resolveTourTarget({ current: null })).toBeNull();
    expect(resolveTourTarget(null)).toBeNull();
    expect(resolveTourTarget(undefined)).toBeNull();
    element.remove();
  });

  it('accepts a ref target and scrolls it into view when it is off screen', () => {
    const scrollIntoView = jest.fn();
    const Harness = ({ target }: { target?: TourTarget }) => {
      const ref = useRef<HTMLDivElement>(null);
      return (
        <>
          <div ref={ref}>Ref target</div>
          <Tour defaultOpen>
            <TourStep target={target ?? ref} scrollIntoView={{ block: 'start' }}>
              <StepCard title="Ref" />
            </TourStep>
          </Tour>
        </>
      );
    };
    Element.prototype.getBoundingClientRect = function () {
      return { top: 5000, left: 0, bottom: 5040, right: 100, width: 100, height: 40, x: 0, y: 5000, toJSON: () => ({}) } as DOMRect;
    };
    const spy = jest.spyOn(HTMLElement.prototype, 'scrollIntoView').mockImplementation(scrollIntoView);
    render(<Harness />);
    expect(screen.getByTestId('content')).toHaveAttribute('data-placement', 'bottom');
    expect(scrollIntoView).toHaveBeenCalledWith({ block: 'start' });
    spy.mockRestore();
  });

  it('does not scroll a visible target or when scrollIntoView is false', () => {
    const scrollIntoView = jest.fn();
    const spy = jest.spyOn(HTMLElement.prototype, 'scrollIntoView').mockImplementation(scrollIntoView);
    render(
      <>
        <div id="visible-target">Visible</div>
        <div id="other">Other</div>
        <Tour defaultOpen>
          <TourStep target="#visible-target">
            <StepCard title="Visible" />
          </TourStep>
          <TourStep target="#other" scrollIntoView={false}>
            <StepCard title="Other" />
          </TourStep>
        </Tour>
      </>,
    );
    expect(scrollIntoView).not.toHaveBeenCalled();
    spy.mockRestore();
  });
});

describe('TourOverlay', () => {
  it('dims the screen with a cutout around the target', () => {
    renderTour();
    const overlay = screen.getByTestId('overlay');
    expect(overlay).toHaveAttribute('aria-hidden', 'true');
    expect(overlay).toHaveAttribute('data-spotlight', '');
    expect(overlay.style.position).toBe('fixed');
    expect(overlay.style.pointerEvents).toBe('none');
    expect(overlay.querySelector('[data-tour-overlay-mask]')).toHaveAttribute('fill-rule', 'evenodd');
    expect(overlay.querySelector('[data-tour-overlay-shield]')).toBeInTheDocument();
  });

  it('lets clicks reach the target with allowTargetInteraction', () => {
    render(
      <>
        <button type="button" id="clickable">
          Clickable
        </button>
        <Tour defaultOpen>
          <TourOverlay data-testid="overlay" allowTargetInteraction />
          <TourStep target="#clickable">
            <StepCard title="Click" />
          </TourStep>
        </Tour>
      </>,
    );
    expect(screen.getByTestId('overlay').querySelector('[data-tour-overlay-shield]')).not.toBeInTheDocument();
  });

  it('dims everything on a centered step', async () => {
    const user = userEvent.setup();
    renderTour();
    await user.click(screen.getByRole('button', { name: 'Next' }));
    await user.click(screen.getByRole('button', { name: 'Next' }));
    const overlay = screen.getByTestId('overlay');
    expect(overlay).not.toHaveAttribute('data-spotlight');
    expect(overlay.querySelector('[data-tour-overlay-shield]')).not.toBeInTheDocument();
  });

  it('follows viewport resizes', () => {
    renderTour();
    act(() => {
      window.innerWidth = 800;
      window.dispatchEvent(new Event('resize'));
    });
    expect(screen.getByTestId('overlay')).toHaveAttribute('width', '800');
  });

  it('builds the path with an evenodd cutout clamped to the box', () => {
    expect(getTourOverlayPath({ width: 100, height: 50 }, null, 8)).toBe('M0,0 H100 V50 H0 Z');
    const withHole = getTourOverlayPath({ width: 100, height: 50 }, { x: 10, y: 10, width: 20, height: 6 }, 8);
    expect(withHole.startsWith('M0,0 H100 V50 H0 Z M13,10')).toBe(true);
    expect(withHole).toContain('A3,3 0 0 1 30,13');
  });
});
