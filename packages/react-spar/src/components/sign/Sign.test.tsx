import { createRef } from 'react';
import { axe } from 'vitest-axe';
import { describe, expect, it } from 'vitest';

import { TakeoffSparProvider } from '../../provider';
import { renderWithProvider as render, screen } from '../../test-utils';

import { Sign } from './index';

const iconOf = (root: HTMLElement) => root.querySelector('[data-slot="icon"]');

describe('Sign', () => {
  describe('rendering', () => {
    it('renders a span with the root slot contract and default hooks', () => {
      render(<Sign data-testid="sign" />);

      const root = screen.getByTestId('sign');
      expect(root.tagName).toBe('SPAN');
      expect(root).toHaveClass('tk-sign');
      expect(root).toHaveAttribute('data-slot', 'root');
      expect(root).toHaveAttribute('data-variant', 'info');
      expect(root).toHaveAttribute('data-type', 'filled');
      expect(root).toHaveAttribute('data-size', 'base');
      expect(root).not.toHaveAttribute('data-rounded');
    });

    it.each([
      ['success', 'filledLight', 'xxsmall'],
      ['warning', 'light', 'xsmall'],
      ['danger', 'outlined', 'small'],
      ['purple', 'outlinedLight', 'large'],
      ['whiteOverlay', 'filled', 'xlarge'],
      ['black', 'filled', 'xxlarge'],
    ] as const)('emits variant=%s appearance=%s size=%s as data-* only', (variant, appearance, size) => {
      render(<Sign data-testid="sign" variant={variant} appearance={appearance} size={size} rounded />);

      const root = screen.getByTestId('sign');
      expect(root).toHaveAttribute('data-variant', variant);
      expect(root).toHaveAttribute('data-type', appearance);
      expect(root).toHaveAttribute('data-size', size);
      expect(root).toHaveAttribute('data-rounded', '');
      expect(root).not.toHaveAttribute('variant');
      expect(root).not.toHaveAttribute('appearance');
      expect(root).not.toHaveAttribute('size');
      expect(root).not.toHaveAttribute('rounded');
    });

    it('renders as another element through `as` and forwards the ref', () => {
      const ref = createRef<HTMLDivElement>();
      render(<Sign as="div" data-testid="sign" ref={ref} />);

      expect(screen.getByTestId('sign').tagName).toBe('DIV');
      expect(ref.current).toBe(screen.getByTestId('sign'));
    });
  });

  describe('icon', () => {
    it.each(['info', 'success', 'warning', 'danger'] as const)('draws a default icon for the %s status', variant => {
      render(<Sign data-testid="sign" variant={variant} />);

      const icon = iconOf(screen.getByTestId('sign'));
      expect(icon).toHaveClass('tk-sign-icon');
      expect(icon).toHaveAttribute('aria-hidden', 'true');
      expect(icon?.querySelector('svg')).not.toBeNull();
    });

    it('draws no icon slot for a palette variant without children', () => {
      render(<Sign data-testid="sign" variant="primary" />);

      expect(iconOf(screen.getByTestId('sign'))).toBeNull();
    });

    it('renders children in place of the default icon', () => {
      render(
        <Sign data-testid="sign" variant="success">
          <svg data-testid="custom" />
        </Sign>,
      );

      const icon = iconOf(screen.getByTestId('sign'));
      expect(icon?.children).toHaveLength(1);
      expect(screen.getByTestId('custom').parentElement).toBe(icon);
    });

    it('renders children for a palette variant', () => {
      render(
        <Sign data-testid="sign" variant="teal">
          <svg data-testid="custom" />
        </Sign>,
      );

      expect(screen.getByTestId('custom').parentElement).toBe(iconOf(screen.getByTestId('sign')));
    });

    it('falls back to the default icon for non-renderable children', () => {
      render(
        <Sign data-testid="sign" variant="info">
          {false}
        </Sign>,
      );

      expect(iconOf(screen.getByTestId('sign'))?.querySelector('svg')).not.toBeNull();
    });
  });

  describe('accessibility', () => {
    it('is hidden from assistive technology by default', () => {
      render(<Sign data-testid="sign" />);

      const root = screen.getByTestId('sign');
      expect(root).toHaveAttribute('aria-hidden', 'true');
      expect(root).not.toHaveAttribute('role');
    });

    it('becomes an image named by aria-label', () => {
      render(<Sign variant="danger" aria-label="Error" />);

      const img = screen.getByRole('img', { name: 'Error' });
      expect(img).toHaveClass('tk-sign');
      expect(img).not.toHaveAttribute('aria-hidden');
    });

    it('becomes an image named by aria-labelledby', () => {
      render(
        <>
          <span id="sign-label">Verified</span>
          <Sign variant="verified" aria-labelledby="sign-label" />
        </>,
      );

      expect(screen.getByRole('img', { name: 'Verified' })).toBeInTheDocument();
    });

    it('lets a consumer role win', () => {
      render(<Sign data-testid="sign" aria-label="Status" role="status" />);

      expect(screen.getByTestId('sign')).toHaveAttribute('role', 'status');
    });

    it('has no a11y violations, decorative or named', async () => {
      const { container } = render(
        <p>
          <Sign variant="success" /> Saved
          <Sign variant="warning" aria-label="Warning" />
        </p>,
      );

      expect(await axe(container)).toHaveNoViolations();
    });
  });

  describe('customization', () => {
    it('applies theme defaults, with instance props winning', () => {
      render(
        <TakeoffSparProvider components={{ Sign: { defaultProps: { variant: 'success', appearance: 'outlined', size: 'small', rounded: true } } }}>
          <Sign data-testid="sign" size="large" />
        </TakeoffSparProvider>,
      );

      const root = screen.getByTestId('sign');
      expect(root).toHaveAttribute('data-variant', 'success');
      expect(root).toHaveAttribute('data-type', 'outlined');
      expect(root).toHaveAttribute('data-size', 'large');
      expect(root).toHaveAttribute('data-rounded', '');
    });

    it('merges theme and instance classNames and slotProps on root and icon', () => {
      render(
        <TakeoffSparProvider components={{ Sign: { classNames: { root: 'theme-root', icon: 'theme-icon' }, slotProps: { icon: { title: 'theme' } } } }}>
          <Sign data-testid="sign" className="own" classNames={{ icon: 'instance-icon' }} slotProps={{ root: { id: 'sign-root' }, icon: { id: 'sign-icon' } }} />
        </TakeoffSparProvider>,
      );

      const root = screen.getByTestId('sign');
      expect(root).toHaveClass('tk-sign', 'theme-root', 'own');
      expect(root).toHaveAttribute('id', 'sign-root');

      const icon = iconOf(root);
      expect(icon).toHaveClass('tk-sign-icon', 'theme-icon', 'instance-icon');
      expect(icon).toHaveAttribute('id', 'sign-icon');
      expect(icon).toHaveAttribute('title', 'theme');
    });
  });
});
