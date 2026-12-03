import { axe } from 'vitest-axe';
import { describe, expect, it } from 'vitest';

import { TakeoffSparProvider } from '../../provider';
import { renderWithProvider as render, screen } from '../../test-utils';
import { Button } from '../button';

import { EmptyState } from './index';

const renderEmptyState = (rootProps: Parameters<typeof EmptyState>[0] = {}) =>
  render(
    <EmptyState data-testid="empty" {...rootProps}>
      <EmptyState.Icon>
        <svg data-testid="art" />
      </EmptyState.Icon>
      <EmptyState.Title>No flights yet</EmptyState.Title>
      <EmptyState.Description>Booked flights show up here.</EmptyState.Description>
      <EmptyState.Actions>
        <Button>Book a flight</Button>
      </EmptyState.Actions>
    </EmptyState>,
  );

describe('EmptyState (compound)', () => {
  describe('rendering', () => {
    it('renders the root as a div with the root slot contract', () => {
      renderEmptyState();

      const root = screen.getByTestId('empty');
      expect(root.tagName).toBe('DIV');
      expect(root).toHaveClass('tk-empty-state');
      expect(root).toHaveAttribute('data-slot', 'root');
      expect(root).not.toHaveAttribute('role');
    });

    it('emits the default type and size on the root', () => {
      renderEmptyState();

      const root = screen.getByTestId('empty');
      expect(root).toHaveAttribute('data-type', 'basic');
      expect(root).toHaveAttribute('data-size', 'base');
    });

    it.each([
      ['light', 'small'],
      ['divided', 'base'],
      ['dark', 'small'],
      ['primary', 'base'],
    ] as const)('emits type=%s and size=%s', (type, size) => {
      renderEmptyState({ type, size });

      const root = screen.getByTestId('empty');
      expect(root).toHaveAttribute('data-type', type);
      expect(root).toHaveAttribute('data-size', size);
      expect(root).not.toHaveAttribute('type');
      expect(root).not.toHaveAttribute('size');
    });

    it('renders every part with its canonical class, slot and tag', () => {
      renderEmptyState();

      const icon = screen.getByTestId('art').parentElement!;
      expect(icon.tagName).toBe('DIV');
      expect(icon).toHaveClass('tk-empty-state-icon');
      expect(icon).toHaveAttribute('data-slot', 'root');

      const title = screen.getByText('No flights yet');
      expect(title.tagName).toBe('DIV');
      expect(title).toHaveClass('tk-empty-state-title');

      const description = screen.getByText('Booked flights show up here.');
      expect(description.tagName).toBe('P');
      expect(description).toHaveClass('tk-empty-state-description');

      const actions = screen.getByRole('button', { name: 'Book a flight' }).parentElement!;
      expect(actions).toHaveClass('tk-empty-state-actions');
      expect(actions).toHaveAttribute('data-slot', 'root');
    });

    it('renders with any part omitted', () => {
      render(
        <EmptyState data-testid="empty">
          <EmptyState.Title>No results</EmptyState.Title>
        </EmptyState>,
      );

      const root = screen.getByTestId('empty');
      expect(root.children).toHaveLength(1);
      expect(root.querySelector('.tk-empty-state-icon')).toBeNull();
      expect(root.querySelector('.tk-empty-state-actions')).toBeNull();
    });

    it('passes native attributes through, so a consumer can add role="status"', () => {
      renderEmptyState({ 'role': 'status', 'aria-live': 'polite' });

      expect(screen.getByRole('status')).toHaveClass('tk-empty-state');
    });
  });

  describe('icon accessibility', () => {
    it('hides the icon from assistive technology by default', () => {
      renderEmptyState();

      expect(screen.getByTestId('art').parentElement).toHaveAttribute('aria-hidden', 'true');
    });

    it('exposes an informative image when aria-hidden is turned off', () => {
      render(
        <EmptyState>
          <EmptyState.Icon aria-hidden={false}>
            <img alt="Empty suitcase" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" />
          </EmptyState.Icon>
        </EmptyState>,
      );

      expect(screen.getByRole('img', { name: 'Empty suitcase' })).toBeInTheDocument();
    });
  });

  describe('polymorphism', () => {
    it('renders the root and parts as other elements via `as`', () => {
      render(
        <EmptyState as="section" aria-label="Search results">
          <EmptyState.Icon as="span" />
          <EmptyState.Title as="h2">No results</EmptyState.Title>
          <EmptyState.Description as="div">Try another date.</EmptyState.Description>
          <EmptyState.Actions as="footer" />
        </EmptyState>,
      );

      expect(screen.getByRole('region', { name: 'Search results' })).toHaveClass('tk-empty-state');
      expect(screen.getByRole('heading', { level: 2, name: 'No results' })).toHaveClass('tk-empty-state-title');
      expect(screen.getByText('Try another date.').tagName).toBe('DIV');
      expect(document.querySelector('.tk-empty-state-icon')!.tagName).toBe('SPAN');
      expect(document.querySelector('.tk-empty-state-actions')!.tagName).toBe('FOOTER');
    });

    it('forwards refs to the rendered elements', () => {
      let rootNode: HTMLDivElement | null = null;
      let descriptionNode: HTMLParagraphElement | null = null;
      render(
        <EmptyState ref={node => void (rootNode = node)} data-testid="empty">
          <EmptyState.Description ref={node => void (descriptionNode = node)}>Nothing here</EmptyState.Description>
        </EmptyState>,
      );

      expect(rootNode).toBe(screen.getByTestId('empty'));
      expect(descriptionNode).toBe(screen.getByText('Nothing here'));
    });
  });

  describe('customization', () => {
    it('applies theme default props, with instance props winning', () => {
      render(
        <TakeoffSparProvider components={{ EmptyState: { defaultProps: { type: 'divided', size: 'small' } } }}>
          <EmptyState data-testid="empty" size="base" />
        </TakeoffSparProvider>,
      );

      const root = screen.getByTestId('empty');
      expect(root).toHaveAttribute('data-type', 'divided');
      expect(root).toHaveAttribute('data-size', 'base');
    });

    it('merges theme and instance classNames and slotProps on every part', () => {
      render(
        <TakeoffSparProvider
          components={{
            EmptyStateTitle: { classNames: { root: 'theme-title' } },
            EmptyStateActions: { slotProps: { root: { id: 'theme-actions' } } },
          }}
        >
          <EmptyState classNames={{ root: 'custom-root' }} slotProps={{ root: { id: 'empty' } }}>
            <EmptyState.Icon classNames={{ root: 'custom-icon' }} />
            <EmptyState.Title className="instance-title">Title</EmptyState.Title>
            <EmptyState.Description slotProps={{ root: { id: 'desc' } }}>Description</EmptyState.Description>
            <EmptyState.Actions />
          </EmptyState>
        </TakeoffSparProvider>,
      );

      const root = document.getElementById('empty')!;
      expect(root).toHaveClass('tk-empty-state', 'custom-root');
      expect(root.querySelector('.tk-empty-state-icon')).toHaveClass('custom-icon');
      expect(screen.getByText('Title')).toHaveClass('tk-empty-state-title', 'theme-title', 'instance-title');
      expect(screen.getByText('Description')).toHaveAttribute('id', 'desc');
      expect(root.querySelector('.tk-empty-state-actions')).toHaveAttribute('id', 'theme-actions');
    });

    it('keeps the canonical data-* hooks over root slotProps', () => {
      render(<EmptyState data-testid="empty" type="dark" slotProps={{ root: { 'data-type': 'basic' } as Record<string, string> }} />);

      expect(screen.getByTestId('empty')).toHaveAttribute('data-type', 'dark');
    });
  });

  describe('context boundaries', () => {
    it.each([
      ['Icon', () => <EmptyState.Icon />],
      ['Title', () => <EmptyState.Title>Loose</EmptyState.Title>],
      ['Description', () => <EmptyState.Description>Loose</EmptyState.Description>],
      ['Actions', () => <EmptyState.Actions />],
    ] as const)('throws when EmptyState.%s renders outside the root', (name, Part) => {
      expect(() => render(<Part />)).toThrow(new RegExp(`EmptyState\\.${name} must be used within EmptyStateProvider`));
    });
  });

  describe('display names', () => {
    it('sets dotted display names on every part', () => {
      expect(EmptyState.displayName).toBe('EmptyState');
      expect(EmptyState.Icon.displayName).toBe('EmptyState.Icon');
      expect(EmptyState.Title.displayName).toBe('EmptyState.Title');
      expect(EmptyState.Description.displayName).toBe('EmptyState.Description');
      expect(EmptyState.Actions.displayName).toBe('EmptyState.Actions');
    });
  });

  describe('accessibility', () => {
    it('has no a11y violations', async () => {
      const { container } = renderEmptyState({ type: 'divided' });
      expect(await axe(container)).toHaveNoViolations();
    });

    it('has no a11y violations as a status with a heading title', async () => {
      const { container } = render(
        <EmptyState role="status" size="small">
          <EmptyState.Title as="h2">No results</EmptyState.Title>
          <EmptyState.Description>Try another date.</EmptyState.Description>
        </EmptyState>,
      );
      expect(await axe(container)).toHaveNoViolations();
    });
  });
});
