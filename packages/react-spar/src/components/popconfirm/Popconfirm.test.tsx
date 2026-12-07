import { act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { axe } from 'vitest-axe';
import { describe, expect, it, vi } from 'vitest';

import { TakeoffSparProvider } from '../../provider';
import { render, screen } from '../../test-utils';

import { Popconfirm } from './index';
import type { PopconfirmProps, PopconfirmVariant } from './types';

const deferred = () => {
  let resolve!: () => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<void>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
};

const Fixture = ({ variant, icon = true, description = true, ...props }: PopconfirmProps & { variant?: PopconfirmVariant; icon?: boolean; description?: boolean }) => (
  <Popconfirm {...props}>
    <Popconfirm.Trigger>Delete</Popconfirm.Trigger>
    <Popconfirm.Content variant={variant}>
      {icon && <Popconfirm.Icon />}
      <Popconfirm.Title>Delete this row?</Popconfirm.Title>
      {description && <Popconfirm.Description>This cannot be undone.</Popconfirm.Description>}
      <Popconfirm.Actions>
        <Popconfirm.Cancel />
        <Popconfirm.Confirm />
      </Popconfirm.Actions>
      <Popconfirm.Arrow />
    </Popconfirm.Content>
  </Popconfirm>
);

const content = () => document.querySelector<HTMLElement>('.tk-popconfirm-content');

describe('Popconfirm (compound)', () => {
  describe('rendering', () => {
    it('renders the trigger and keeps the content unmounted while closed', () => {
      render(<Fixture />);
      const trigger = screen.getByRole('button', { name: 'Delete' });
      expect(trigger).toHaveClass('tk-popconfirm-trigger');
      expect(trigger).toHaveAttribute('data-slot', 'root');
      expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');
      expect(content()).toBeNull();
    });

    it('renders the anatomy with tk-* classes and slots, portalled to the body', () => {
      render(<Fixture defaultOpen />);
      const panel = screen.getByRole('alertdialog', { name: 'Delete this row?' });
      expect(panel).toBe(content());
      expect(panel.parentElement).toBe(document.body);
      expect(panel).toHaveAttribute('data-slot', 'root');
      expect(panel).toHaveAttribute('data-variant', 'white');
      expect(panel).toHaveAttribute('data-side', 'bottom');
      expect(panel).toHaveAccessibleDescription('This cannot be undone.');

      expect(panel.querySelector('.tk-popconfirm-icon')).toHaveAttribute('aria-hidden', 'true');
      expect(panel.querySelector('.tk-popconfirm-icon svg')).not.toBeNull();
      expect(screen.getByText('Delete this row?')).toHaveClass('tk-popconfirm-title');
      expect(screen.getByText('Delete this row?').tagName).toBe('DIV');
      expect(screen.getByText('This cannot be undone.')).toHaveClass('tk-popconfirm-description');
      expect(screen.getByText('This cannot be undone.').tagName).toBe('P');
      expect(panel.querySelector('.tk-popconfirm-actions')).toHaveAttribute('data-slot', 'root');
      expect(panel.querySelector('svg.tk-popconfirm-arrow')).not.toBeNull();
      expect(panel.querySelector('.tk-popconfirm-arrow .tk-arrow-border')).not.toBeNull();
    });

    it('renders Cancel and Confirm as small Takeoff Buttons with English default labels', () => {
      render(<Fixture defaultOpen />);
      const cancel = screen.getByRole('button', { name: 'No' });
      const confirm = screen.getByRole('button', { name: 'Yes' });
      expect(cancel).toHaveClass('tk-button', 'tk-popconfirm-cancel');
      expect(confirm).toHaveClass('tk-button', 'tk-popconfirm-confirm');
      expect(cancel).toHaveAttribute('data-size', 'small');
      expect(confirm).toHaveAttribute('data-size', 'small');
      expect(cancel).toHaveAttribute('data-type', 'text');
      expect(confirm).toHaveAttribute('data-type', 'filled');
    });

    it.each<[PopconfirmVariant, string, string]>([
      ['white', 'primary', 'black'],
      ['dark', 'white', 'white'],
      ['info', 'info', 'black'],
      ['success', 'success', 'black'],
      ['warning', 'warning', 'black'],
      ['danger', 'danger', 'black'],
    ])('variant %s: data-variant on the content, confirm %s, cancel %s', (variant, confirmVariant, cancelVariant) => {
      render(<Fixture defaultOpen variant={variant} />);
      expect(content()).toHaveAttribute('data-variant', variant);
      expect(screen.getByRole('button', { name: 'Yes' })).toHaveAttribute('data-variant', confirmVariant);
      expect(screen.getByRole('button', { name: 'No' })).toHaveAttribute('data-variant', cancelVariant);
    });

    it('lets Cancel / Confirm override the button variant, appearance and label', () => {
      render(
        <Popconfirm defaultOpen>
          <Popconfirm.Trigger>Open</Popconfirm.Trigger>
          <Popconfirm.Content>
            <Popconfirm.Title>Remove?</Popconfirm.Title>
            <Popconfirm.Actions>
              <Popconfirm.Cancel appearance="outlined">Keep</Popconfirm.Cancel>
              <Popconfirm.Confirm variant="danger">Remove</Popconfirm.Confirm>
            </Popconfirm.Actions>
          </Popconfirm.Content>
        </Popconfirm>,
      );
      expect(screen.getByRole('button', { name: 'Keep' })).toHaveAttribute('data-type', 'outlined');
      expect(screen.getByRole('button', { name: 'Remove' })).toHaveAttribute('data-variant', 'danger');
    });

    it('renders custom icon children instead of the default glyph', () => {
      render(
        <Popconfirm defaultOpen>
          <Popconfirm.Trigger>Open</Popconfirm.Trigger>
          <Popconfirm.Content variant="info">
            <Popconfirm.Icon>
              <span data-testid="custom-icon" />
            </Popconfirm.Icon>
            <Popconfirm.Title>Sure?</Popconfirm.Title>
          </Popconfirm.Content>
        </Popconfirm>,
      );
      const icon = document.querySelector('.tk-popconfirm-icon') as HTMLElement;
      expect(icon).toContainElement(screen.getByTestId('custom-icon'));
      expect(icon.querySelector('svg')).toBeNull();
    });
  });

  describe('behavior', () => {
    it('confirms: onConfirm once, then closes and returns focus to the trigger', async () => {
      const user = userEvent.setup();
      const onConfirm = vi.fn();
      const onOpenChange = vi.fn();
      render(<Fixture onConfirm={onConfirm} onOpenChange={onOpenChange} />);
      await user.click(screen.getByRole('button', { name: 'Delete' }));
      expect(screen.getByRole('button', { name: 'No' })).toHaveFocus();
      await user.click(screen.getByRole('button', { name: 'Yes' }));

      expect(onConfirm).toHaveBeenCalledTimes(1);
      expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
      expect(content()).toBeNull();
      expect(screen.getByRole('button', { name: 'Delete' })).toHaveFocus();
    });

    it('cancels: onCancel once, onConfirm never', async () => {
      const user = userEvent.setup();
      const onConfirm = vi.fn();
      const onCancel = vi.fn();
      render(<Fixture defaultOpen onConfirm={onConfirm} onCancel={onCancel} />);
      await user.click(screen.getByRole('button', { name: 'No' }));
      expect(onCancel).toHaveBeenCalledTimes(1);
      expect(onConfirm).not.toHaveBeenCalled();
      expect(content()).toBeNull();
    });

    it('closes on Escape without calling onCancel', async () => {
      const user = userEvent.setup();
      const onCancel = vi.fn();
      render(<Fixture onCancel={onCancel} />);
      await user.click(screen.getByRole('button', { name: 'Delete' }));
      await user.keyboard('{Escape}');
      expect(content()).toBeNull();
      expect(onCancel).not.toHaveBeenCalled();
    });

    it('shows the loading state while an async onConfirm is pending and closes when it resolves', async () => {
      const user = userEvent.setup();
      const request = deferred();
      const onConfirm = vi.fn(() => request.promise);
      render(<Fixture defaultOpen onConfirm={onConfirm} />);
      await user.click(screen.getByRole('button', { name: 'Yes' }));

      const confirm = screen.getByRole('button', { name: 'Yes' });
      expect(confirm).toHaveAttribute('data-loading', '');
      expect(confirm).toHaveAttribute('aria-busy', 'true');
      expect(confirm.querySelector('.tk-button-spinner')).not.toBeNull();
      await user.click(confirm);
      expect(onConfirm).toHaveBeenCalledTimes(1);

      await act(async () => request.resolve());
      expect(content()).toBeNull();
    });

    it('stays open when the async onConfirm rejects', async () => {
      const user = userEvent.setup();
      const request = deferred();
      render(<Fixture defaultOpen onConfirm={() => request.promise} />);
      await user.click(screen.getByRole('button', { name: 'Yes' }));
      await act(async () => request.reject(new Error('failed')));
      expect(content()).not.toBeNull();
      expect(screen.getByRole('button', { name: 'Yes' })).not.toHaveAttribute('data-loading');
    });

    it('passes the pending state to function children', async () => {
      const user = userEvent.setup();
      const request = deferred();
      render(
        <Popconfirm defaultOpen onConfirm={() => request.promise}>
          <Popconfirm.Trigger>Open</Popconfirm.Trigger>
          <Popconfirm.Content>
            <Popconfirm.Title>Save?</Popconfirm.Title>
            <Popconfirm.Actions>
              <Popconfirm.Cancel>{({ isPending }) => (isPending ? 'Wait' : 'Back')}</Popconfirm.Cancel>
              <Popconfirm.Confirm>{({ isPending }) => (isPending ? 'Saving' : 'Save')}</Popconfirm.Confirm>
            </Popconfirm.Actions>
          </Popconfirm.Content>
        </Popconfirm>,
      );
      await user.click(screen.getByRole('button', { name: 'Save' }));
      expect(screen.getByRole('button', { name: 'Saving' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Wait' })).toBeInTheDocument();
      await act(async () => request.resolve());
    });

    it('lets a consumer onClick veto with preventDefault', async () => {
      const user = userEvent.setup();
      const onConfirm = vi.fn();
      const onCancel = vi.fn();
      const onClick = vi.fn((event: React.MouseEvent) => event.preventDefault());
      render(
        <Popconfirm defaultOpen onConfirm={onConfirm} onCancel={onCancel}>
          <Popconfirm.Trigger>Open</Popconfirm.Trigger>
          <Popconfirm.Content>
            <Popconfirm.Title>Sure?</Popconfirm.Title>
            <Popconfirm.Cancel onClick={onClick} />
            <Popconfirm.Confirm onClick={onClick} />
          </Popconfirm.Content>
        </Popconfirm>,
      );
      await user.click(screen.getByRole('button', { name: 'Yes' }));
      await user.click(screen.getByRole('button', { name: 'No' }));
      expect(onClick).toHaveBeenCalledTimes(2);
      expect(onConfirm).not.toHaveBeenCalled();
      expect(onCancel).not.toHaveBeenCalled();
      expect(content()).not.toBeNull();
    });

    it('supports controlled open', async () => {
      const user = userEvent.setup();
      const Controlled = () => {
        const [open, setOpen] = useState(false);
        return (
          <>
            <output>{String(open)}</output>
            <Fixture open={open} onOpenChange={setOpen} />
          </>
        );
      };
      render(<Controlled />);
      await user.click(screen.getByRole('button', { name: 'Delete' }));
      expect(screen.getByRole('status')).toHaveTextContent('true');
      await user.click(screen.getByRole('button', { name: 'No' }));
      expect(screen.getByRole('status')).toHaveTextContent('false');
    });

    it('disables the trigger', async () => {
      const user = userEvent.setup();
      render(<Fixture disabled />);
      await user.click(screen.getByRole('button', { name: 'Delete' }));
      expect(content()).toBeNull();
    });

    it('passes placement through to Spar', () => {
      render(
        <Popconfirm defaultOpen>
          <Popconfirm.Trigger>Open</Popconfirm.Trigger>
          <Popconfirm.Content side="top" align="start">
            <Popconfirm.Title>Sure?</Popconfirm.Title>
          </Popconfirm.Content>
        </Popconfirm>,
      );
      expect(content()).toHaveAttribute('data-side', 'top');
      expect(content()).toHaveAttribute('data-align', 'start');
    });
  });

  describe('customization', () => {
    it('applies provider defaults, classNames and slotProps on every part', () => {
      render(
        <TakeoffSparProvider
          components={{
            Popconfirm: { defaultProps: { defaultOpen: true } },
            PopconfirmContent: { defaultProps: { variant: 'dark' }, classNames: { root: 'theme-content' } },
            PopconfirmConfirm: { defaultProps: { children: 'Evet' } },
            PopconfirmCancel: { defaultProps: { children: 'Hayır' }, slotProps: { root: { title: 'Theme cancel' } } },
          }}
        >
          <Popconfirm>
            <Popconfirm.Trigger classNames={{ root: 'i-trigger' }}>Open</Popconfirm.Trigger>
            <Popconfirm.Content classNames={{ root: 'i-content' }} slotProps={{ root: { title: 'Panel' } }}>
              <Popconfirm.Icon classNames={{ root: 'i-icon' }} />
              <Popconfirm.Title classNames={{ root: 'i-title' }}>Sure?</Popconfirm.Title>
              <Popconfirm.Description slotProps={{ root: { title: 'Desc' } }}>Detail</Popconfirm.Description>
              <Popconfirm.Actions classNames={{ root: 'i-actions' }}>
                <Popconfirm.Cancel classNames={{ root: 'i-cancel' }} />
                <Popconfirm.Confirm slotProps={{ root: { title: 'Go' } }} />
              </Popconfirm.Actions>
              <Popconfirm.Arrow classNames={{ root: 'i-arrow' }} />
            </Popconfirm.Content>
          </Popconfirm>
        </TakeoffSparProvider>,
      );
      expect(screen.getByRole('button', { name: 'Open' })).toHaveClass('tk-popconfirm-trigger', 'i-trigger');
      const panel = content() as HTMLElement;
      expect(panel).toHaveClass('theme-content', 'i-content');
      expect(panel).toHaveAttribute('title', 'Panel');
      expect(panel).toHaveAttribute('data-variant', 'dark');
      expect(panel.querySelector('.tk-popconfirm-icon')).toHaveClass('i-icon');
      expect(screen.getByText('Sure?')).toHaveClass('i-title');
      expect(screen.getByText('Detail')).toHaveAttribute('title', 'Desc');
      expect(panel.querySelector('.tk-popconfirm-actions')).toHaveClass('i-actions');
      expect(screen.getByRole('button', { name: 'Hayır' })).toHaveClass('i-cancel');
      expect(screen.getByRole('button', { name: 'Hayır' })).toHaveAttribute('title', 'Theme cancel');
      expect(screen.getByRole('button', { name: 'Evet' })).toHaveAttribute('title', 'Go');
      expect(panel.querySelector('.tk-popconfirm-arrow')).toHaveClass('i-arrow');
    });

    it('throws when a part is used outside its root', () => {
      const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
      try {
        expect(() => render(<Popconfirm.Title>Orphan</Popconfirm.Title>)).toThrow(/within Popconfirm/);
        expect(() =>
          render(
            <Popconfirm defaultOpen>
              <Popconfirm.Icon />
            </Popconfirm>,
          ),
        ).toThrow(/PopconfirmContentProvider/);
      } finally {
        consoleError.mockRestore();
      }
    });

    it('sets display names on every part', () => {
      expect(Popconfirm.displayName).toBe('Popconfirm');
      expect(Popconfirm.Trigger.displayName).toBe('Popconfirm.Trigger');
      expect(Popconfirm.Content.displayName).toBe('Popconfirm.Content');
      expect(Popconfirm.Icon.displayName).toBe('Popconfirm.Icon');
      expect(Popconfirm.Title.displayName).toBe('Popconfirm.Title');
      expect(Popconfirm.Description.displayName).toBe('Popconfirm.Description');
      expect(Popconfirm.Actions.displayName).toBe('Popconfirm.Actions');
      expect(Popconfirm.Cancel.displayName).toBe('Popconfirm.Cancel');
      expect(Popconfirm.Confirm.displayName).toBe('Popconfirm.Confirm');
      expect(Popconfirm.Arrow.displayName).toBe('Popconfirm.Arrow');
    });
  });

  describe('accessibility', () => {
    it.each<PopconfirmVariant>(['white', 'dark', 'danger'])('has no axe violations when open (%s)', async variant => {
      render(<Fixture defaultOpen variant={variant} />);
      expect(await axe(document.body, { rules: { region: { enabled: false } } })).toHaveNoViolations();
    });

    it('has no axe violations without an icon or description', async () => {
      render(<Fixture defaultOpen icon={false} description={false} />);
      expect(screen.getByRole('alertdialog')).not.toHaveAttribute('aria-describedby');
      expect(await axe(document.body, { rules: { region: { enabled: false } } })).toHaveNoViolations();
    });
  });
});
