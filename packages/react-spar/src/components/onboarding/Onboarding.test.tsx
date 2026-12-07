import { useState } from 'react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { TakeoffSparProvider } from '../../provider';
import { render as plainRender, renderWithProvider as render, screen } from '../../test-utils';

import { Onboarding, type OnboardingProps, type OnboardingProgressType } from './index';

// jsdom lays nothing out; give the tour targets a visible box so Floating UI
// places the card next to them.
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

const Card = ({ title, progress = 'slider' }: { title: string; progress?: OnboardingProgressType }) => (
  <Onboarding.Content data-testid="card">
    <Onboarding.Arrow data-testid="arrow" />
    <Onboarding.Header data-testid="header">
      <Onboarding.Icon data-testid="icon">
        <svg />
      </Onboarding.Icon>
      <Onboarding.Title>{title}</Onboarding.Title>
      <Onboarding.Close />
    </Onboarding.Header>
    <Onboarding.Body data-testid="body">
      <Onboarding.Description>{`${title} text`}</Onboarding.Description>
    </Onboarding.Body>
    <Onboarding.Footer data-testid="footer">
      <Onboarding.Progress type={progress} data-testid="progress" />
      <Onboarding.Actions data-testid="actions">
        <Onboarding.Prev />
        <Onboarding.Next />
      </Onboarding.Actions>
    </Onboarding.Footer>
  </Onboarding.Content>
);

const renderTour = (props: Partial<OnboardingProps> = {}, progress?: OnboardingProgressType) =>
  render(
    <>
      <main>
        <button type="button" id="search-target">
          Search
        </button>
        <div id="filters-target">Filters</div>
      </main>
      <Onboarding defaultOpen {...props}>
        <Onboarding.Overlay data-testid="overlay" />
        <Onboarding.Step target="#search-target">
          <Card title="Search" progress={progress} />
        </Onboarding.Step>
        <Onboarding.Step target="#filters-target" side="right">
          <Card title="Filters" progress={progress} />
        </Onboarding.Step>
        <Onboarding.Step>
          <Card title="Done" progress={progress} />
        </Onboarding.Step>
      </Onboarding>
    </>,
  );

describe('Onboarding (compound)', () => {
  describe('rendering', () => {
    it('renders nothing while closed', () => {
      renderTour({ defaultOpen: false });
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(screen.queryByTestId('overlay')).not.toBeInTheDocument();
    });

    it('renders the active step card with its slot contract', () => {
      renderTour();
      const card = screen.getByRole('dialog', { name: 'Search' });
      expect(card).toHaveClass('tk-onboarding-content');
      expect(card).toHaveAttribute('data-slot', 'root');
      expect(card).toHaveAttribute('data-type', 'basic');
      expect(card).toHaveAttribute('data-placement', 'bottom');
      expect(card).toHaveAttribute('aria-modal', 'true');
      expect(card).toHaveAccessibleDescription('Search text');
    });

    it('renders every part with its tk-* class', () => {
      renderTour();
      expect(screen.getByTestId('overlay')).toHaveClass('tk-onboarding-overlay');
      expect(screen.getByTestId('arrow')).toHaveClass('tk-onboarding-arrow');
      expect(screen.getByTestId('header')).toHaveClass('tk-onboarding-header');
      expect(screen.getByTestId('icon')).toHaveClass('tk-onboarding-icon');
      expect(screen.getByTestId('icon')).toHaveAttribute('aria-hidden', 'true');
      expect(screen.getByRole('heading', { name: 'Search' })).toHaveClass('tk-onboarding-title');
      expect(screen.getByRole('button', { name: 'Close' })).toHaveClass('tk-onboarding-close');
      expect(screen.getByTestId('body')).toHaveClass('tk-onboarding-body');
      expect(screen.getByText('Search text')).toHaveClass('tk-onboarding-description');
      expect(screen.getByTestId('footer')).toHaveClass('tk-onboarding-footer');
      expect(screen.getByTestId('progress')).toHaveClass('tk-onboarding-progress');
      expect(screen.getByTestId('actions')).toHaveClass('tk-onboarding-actions');
      expect(screen.getByRole('button', { name: 'Next' })).toHaveClass('tk-onboarding-next', 'tk-button');
    });

    it('renders Onboarding.Media', () => {
      render(
        <Onboarding defaultOpen>
          <Onboarding.Step>
            <Onboarding.Content>
              <Onboarding.Title>Welcome</Onboarding.Title>
              <Onboarding.Body>
                <Onboarding.Media data-testid="media">
                  <img src="cover.png" alt="" />
                </Onboarding.Media>
              </Onboarding.Body>
            </Onboarding.Content>
          </Onboarding.Step>
        </Onboarding>,
      );
      expect(screen.getByTestId('media')).toHaveClass('tk-onboarding-media');
    });

    it('centers a step without a target and drops the arrow', async () => {
      const user = userEvent.setup();
      renderTour();
      await user.click(screen.getByRole('button', { name: 'Next' }));
      await user.click(screen.getByRole('button', { name: 'Next' }));
      const card = screen.getByRole('dialog', { name: 'Done' });
      expect(card).toHaveAttribute('data-placement', 'center');
      expect(screen.queryByTestId('arrow')).not.toBeInTheDocument();
      expect(screen.getByTestId('overlay')).not.toHaveAttribute('data-spotlight');
    });

    it.each(['light', 'dark'] as const)('emits data-type=%s on the card', type => {
      renderTour({ type });
      expect(screen.getByRole('dialog')).toHaveAttribute('data-type', type);
    });

    it('emits the header and footer band types', () => {
      render(
        <Onboarding defaultOpen>
          <Onboarding.Step>
            <Onboarding.Content>
              <Onboarding.Header data-testid="header" headerType="primary">
                <Onboarding.Title>Bands</Onboarding.Title>
              </Onboarding.Header>
              <Onboarding.Footer data-testid="footer" footerType="divided" />
            </Onboarding.Content>
          </Onboarding.Step>
        </Onboarding>,
      );
      expect(screen.getByTestId('header')).toHaveAttribute('data-header-type', 'primary');
      expect(screen.getByTestId('footer')).toHaveAttribute('data-footer-type', 'divided');
    });

    it('defaults the band types to basic', () => {
      renderTour();
      expect(screen.getByTestId('header')).toHaveAttribute('data-header-type', 'basic');
      expect(screen.getByTestId('footer')).toHaveAttribute('data-footer-type', 'basic');
    });

    it('applies the default spotlight geometry to the overlay', () => {
      renderTour();
      const path = screen.getByTestId('overlay').querySelector('path');
      // 4px padding around the 120×40 target at (100,100), 8px corners.
      expect(path?.getAttribute('d')).toContain('M104,96');
    });
  });

  describe('navigation', () => {
    it('moves with Next / Back, hides Back on the first step and finishes', async () => {
      const user = userEvent.setup();
      const onActiveChange = vi.fn();
      const onFinish = vi.fn();
      const onOpenChange = vi.fn();
      renderTour({ onActiveChange, onFinish, onOpenChange });

      expect(screen.queryByRole('button', { name: 'Back' })).not.toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: 'Next' }));
      expect(onActiveChange).toHaveBeenCalledWith(1);
      expect(screen.getByRole('dialog', { name: 'Filters' })).toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: 'Back' }));
      expect(screen.getByRole('dialog', { name: 'Search' })).toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: 'Next' }));
      await user.click(screen.getByRole('button', { name: 'Next' }));
      await user.click(screen.getByRole('button', { name: 'Finish' }));
      expect(onFinish).toHaveBeenCalledTimes(1);
      expect(onOpenChange).toHaveBeenCalledWith(false, 'finish');
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('closes from Onboarding.Close and Escape', async () => {
      const user = userEvent.setup();
      const onOpenChange = vi.fn();
      const { unmount } = renderTour({ onOpenChange });
      await user.click(screen.getByRole('button', { name: 'Close' }));
      expect(onOpenChange).toHaveBeenLastCalledWith(false, 'close');
      unmount();

      renderTour({ onOpenChange });
      await user.keyboard('{Escape}');
      expect(onOpenChange).toHaveBeenLastCalledWith(false, 'escape');
    });

    it('supports a controlled tour', async () => {
      const user = userEvent.setup();
      const Harness = () => {
        const [open, setOpen] = useState(false);
        const [active, setActive] = useState(0);
        return (
          <>
            <button type="button" onClick={() => setOpen(true)}>
              Start
            </button>
            <span data-testid="active">{active}</span>
            <Onboarding open={open} onOpenChange={setOpen} active={active} onActiveChange={setActive}>
              <Onboarding.Step>
                <Card title="First" />
              </Onboarding.Step>
              <Onboarding.Step>
                <Card title="Second" />
              </Onboarding.Step>
            </Onboarding>
          </>
        );
      };
      render(<Harness />);
      await user.click(screen.getByRole('button', { name: 'Start' }));
      await user.click(screen.getByRole('button', { name: 'Next' }));
      expect(screen.getByTestId('active')).toHaveTextContent('1');
      expect(screen.getByRole('dialog', { name: 'Second' })).toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: 'Finish' }));
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Start' })).toHaveFocus();
    });
  });

  describe('Onboarding.Progress', () => {
    it('renders the slider with padded numbers and a proportional bar', () => {
      renderTour();
      const progress = screen.getByRole('img', { name: 'Step 1 of 3' });
      expect(progress).toHaveAttribute('data-type', 'slider');
      expect(progress).toHaveTextContent('0103');
      const bar = progress.querySelector('.tk-onboarding-progress-bar') as HTMLElement;
      expect(bar.style.width).toBe(`${(1 / 3) * 100}%`);
      expect(progress.querySelector('.tk-onboarding-progress-track')).toBeInTheDocument();
      expect(progress.querySelector('[data-current]')).toHaveTextContent('01');
    });

    it('renders the text type with an accented step number and marks completion', async () => {
      const user = userEvent.setup();
      renderTour({}, 'text');
      const progress = screen.getByTestId('progress');
      expect(progress).toHaveTextContent('Step 1/3');
      expect(progress.querySelector('.tk-onboarding-progress-current')).toHaveTextContent('1');
      expect(progress).not.toHaveAttribute('data-complete');
      await user.click(screen.getByRole('button', { name: 'Next' }));
      await user.click(screen.getByRole('button', { name: 'Next' }));
      expect(screen.getByTestId('progress')).toHaveAttribute('data-complete', '');
    });

    it.each(['dot', 'stepper'] as const)('renders one %s item per step with its state', async type => {
      const user = userEvent.setup();
      renderTour({}, type);
      await user.click(screen.getByRole('button', { name: 'Next' }));
      const items = screen.getByTestId('progress').querySelectorAll('.tk-onboarding-progress-item');
      expect(Array.from(items, item => item.getAttribute('data-state'))).toEqual(['complete', 'current', 'upcoming']);
      expect(screen.getByRole('img', { name: 'Step 2 of 3' })).toBeInTheDocument();
    });
  });

  describe('labels', () => {
    it('localizes every string from the root labels', async () => {
      const user = userEvent.setup();
      renderTour({ labels: { next: 'İleri', prev: 'Geri', finish: 'Bitir', close: 'Kapat', progress: 'Adım {current} / {total}' } });
      expect(screen.getByRole('button', { name: 'Kapat' })).toBeInTheDocument();
      expect(screen.getByRole('img', { name: 'Adım 1 / 3' })).toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: 'İleri' }));
      expect(screen.getByRole('button', { name: 'Geri' })).toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: 'İleri' }));
      expect(screen.getByRole('button', { name: 'Bitir' })).toBeInTheDocument();
    });

    it('takes the text template from labels.progressText', () => {
      renderTour({ labels: { progressText: '{current}. adım / {total}' } }, 'text');
      expect(screen.getByTestId('progress')).toHaveTextContent('1. adım / 3');
    });

    it('layers provider labels under instance labels', () => {
      render(
        <TakeoffSparProvider components={{ Onboarding: { defaultProps: { labels: { next: 'Weiter', close: 'Schließen' } } } }}>
          <Onboarding defaultOpen labels={{ close: 'Zu' }}>
            <Onboarding.Step>
              <Card title="Provider" />
            </Onboarding.Step>
            <Onboarding.Step>
              <Card title="Second" />
            </Onboarding.Step>
          </Onboarding>
        </TakeoffSparProvider>,
      );
      expect(screen.getByRole('button', { name: 'Weiter' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Zu' })).toBeInTheDocument();
    });

    it('lets custom children replace the default button content', () => {
      render(
        <Onboarding defaultOpen>
          <Onboarding.Step>
            <Onboarding.Content>
              <Onboarding.Title>Custom</Onboarding.Title>
              <Onboarding.Close>Skip tour</Onboarding.Close>
              <Onboarding.Next>{({ active, count }) => `Go (${active + 1}/${count})`}</Onboarding.Next>
            </Onboarding.Content>
          </Onboarding.Step>
        </Onboarding>,
      );
      expect(screen.getByRole('button', { name: 'Skip tour' })).not.toHaveAttribute('aria-label');
      expect(screen.getByRole('button', { name: 'Go (1/1)' })).toBeInTheDocument();
    });
  });

  describe('buttons', () => {
    it('renders Next as a small primary Button and Back as a text Button', async () => {
      const user = userEvent.setup();
      renderTour();
      const next = screen.getByRole('button', { name: 'Next' });
      expect(next).toHaveAttribute('data-variant', 'primary');
      expect(next).toHaveAttribute('data-type', 'filled');
      expect(next).toHaveAttribute('data-size', 'small');
      await user.click(next);
      const back = screen.getByRole('button', { name: 'Back' });
      expect(back).toHaveAttribute('data-variant', 'black');
      expect(back).toHaveAttribute('data-type', 'text');
    });

    it('uses a white Back on the dark card and honours explicit variants', async () => {
      const user = userEvent.setup();
      render(
        <Onboarding defaultOpen type="dark">
          <Onboarding.Step>
            <Onboarding.Content>
              <Onboarding.Title>One</Onboarding.Title>
              <Onboarding.Next variant="secondary" appearance="outlined" />
            </Onboarding.Content>
          </Onboarding.Step>
          <Onboarding.Step>
            <Onboarding.Content>
              <Onboarding.Title>Two</Onboarding.Title>
              <Onboarding.Prev />
            </Onboarding.Content>
          </Onboarding.Step>
        </Onboarding>,
      );
      const next = screen.getByRole('button', { name: 'Next' });
      expect(next).toHaveAttribute('data-variant', 'secondary');
      expect(next).toHaveAttribute('data-type', 'outlined');
      await user.click(next);
      expect(screen.getByRole('button', { name: 'Back' })).toHaveAttribute('data-variant', 'white');
    });

    it('adapts the default variants to the footer band', async () => {
      const user = userEvent.setup();
      const step = (title: string, footerType: 'primary' | 'light') => (
        <Onboarding.Step key={title}>
          <Onboarding.Content>
            <Onboarding.Title>{title}</Onboarding.Title>
            <Onboarding.Footer footerType={footerType}>
              <Onboarding.Prev />
              <Onboarding.Next />
            </Onboarding.Footer>
          </Onboarding.Content>
        </Onboarding.Step>
      );
      render(
        <Onboarding defaultOpen type="dark">
          {step('One', 'primary')}
          {step('Two', 'primary')}
          {step('Three', 'light')}
          {step('Four', 'light')}
        </Onboarding>,
      );
      expect(screen.getByRole('button', { name: 'Next' })).toHaveAttribute('data-variant', 'white');
      await user.click(screen.getByRole('button', { name: 'Next' }));
      expect(screen.getByRole('button', { name: 'Back' })).toHaveAttribute('data-variant', 'white');
      await user.click(screen.getByRole('button', { name: 'Next' }));
      // A light band on the dark card is light: dark Back, primary Next.
      expect(screen.getByRole('button', { name: 'Back' })).toHaveAttribute('data-variant', 'black');
      expect(screen.getByRole('button', { name: 'Next' })).toHaveAttribute('data-variant', 'primary');
    });

    it('passes the consumer `as` to the Button', () => {
      render(
        <Onboarding defaultOpen>
          <Onboarding.Step>
            <Onboarding.Content>
              <Onboarding.Title>Link</Onboarding.Title>
              <Onboarding.Next as="a" href="#next" data-testid="next-link" />
            </Onboarding.Content>
          </Onboarding.Step>
        </Onboarding>,
      );
      expect(screen.getByTestId('next-link').tagName).toBe('A');
    });
  });

  describe('customization', () => {
    it('merges theme and instance classNames and slotProps', () => {
      render(
        <TakeoffSparProvider
          components={{
            OnboardingContent: { classNames: { root: 'theme-card' } },
            OnboardingProgress: { classNames: { bar: 'theme-bar' }, slotProps: { track: { id: 'theme-track' } } },
            OnboardingHeader: { defaultProps: { headerType: 'dark' } },
          }}
        >
          <Onboarding defaultOpen>
            <Onboarding.Step>
              <Onboarding.Content classNames={{ root: 'own-card' }} data-testid="card">
                <Onboarding.Header data-testid="header">
                  <Onboarding.Title>Theme</Onboarding.Title>
                </Onboarding.Header>
                <Onboarding.Progress data-testid="progress" classNames={{ bar: 'own-bar' }} />
              </Onboarding.Content>
            </Onboarding.Step>
          </Onboarding>
        </TakeoffSparProvider>,
      );
      expect(screen.getByTestId('card')).toHaveClass('tk-onboarding-content', 'theme-card', 'own-card');
      expect(screen.getByTestId('header')).toHaveAttribute('data-header-type', 'dark');
      const progress = screen.getByTestId('progress');
      expect(progress.querySelector('.tk-onboarding-progress-bar')).toHaveClass('theme-bar', 'own-bar');
      expect(progress.querySelector('#theme-track')).toHaveClass('tk-onboarding-progress-track');
    });

    it('applies provider defaults to the root type and to steps', () => {
      render(
        <TakeoffSparProvider components={{ Onboarding: { defaultProps: { type: 'light' } }, OnboardingStep: { defaultProps: { side: 'top' } } }}>
          <button type="button" id="provider-target">
            Target
          </button>
          <Onboarding defaultOpen>
            <Onboarding.Step target="#provider-target">
              <Card title="Themed" />
            </Onboarding.Step>
          </Onboarding>
        </TakeoffSparProvider>,
      );
      const card = screen.getByRole('dialog');
      expect(card).toHaveAttribute('data-type', 'light');
      expect(card).toHaveAttribute('data-side', 'top');
    });

    it('throws when a part is used outside the root', () => {
      const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
      expect(() => plainRender(<Onboarding.Header />)).toThrow('Onboarding.Header must be used within OnboardingProvider');
      expect(() => plainRender(<Onboarding.Step />)).toThrow('Onboarding.Step must be used within OnboardingProvider');
      spy.mockRestore();
    });
  });

  describe('accessibility', () => {
    it('has no a11y violations on a targeted and a centered step', async () => {
      const user = userEvent.setup();
      renderTour();
      expect(await axe(document.body)).toHaveNoViolations();
      await user.click(screen.getByRole('button', { name: 'Next' }));
      await user.click(screen.getByRole('button', { name: 'Next' }));
      expect(await axe(document.body)).toHaveNoViolations();
    });
  });
});
