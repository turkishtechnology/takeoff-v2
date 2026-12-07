import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import {
  Popconfirm,
  PopconfirmArrow,
  PopconfirmCancel,
  PopconfirmConfirm,
  PopconfirmContent,
  PopconfirmDescription,
  PopconfirmTitle,
  PopconfirmTrigger,
  usePopconfirmContext,
  type PopconfirmProps,
} from '../';

const deferred = () => {
  let resolve!: () => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<void>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
};

const Fixture = ({ description = true, title = true, ...props }: PopconfirmProps & { description?: boolean; title?: boolean }) => (
  <Popconfirm {...props}>
    <PopconfirmTrigger>Delete</PopconfirmTrigger>
    <PopconfirmContent aria-label={title ? undefined : 'Confirm delete'}>
      {title && <PopconfirmTitle>Delete this row?</PopconfirmTitle>}
      {description && <PopconfirmDescription>This cannot be undone.</PopconfirmDescription>}
      <PopconfirmCancel>No</PopconfirmCancel>
      <PopconfirmConfirm>{({ isPending }) => (isPending ? 'Deleting' : 'Yes')}</PopconfirmConfirm>
      <PopconfirmArrow />
    </PopconfirmContent>
  </Popconfirm>
);

describe('Popconfirm', () => {
  it('opens from the trigger as an alertdialog labelled by the title and described by the description', async () => {
    const user = userEvent.setup();
    render(<Fixture id="pc" />);

    const trigger = screen.getByRole('button', { name: 'Delete' });
    expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');
    await user.click(trigger);

    const dialog = screen.getByRole('alertdialog', { name: 'Delete this row?' });
    expect(dialog).toHaveAttribute('aria-describedby', 'pc-description');
    expect(dialog).toHaveAttribute('id', 'pc-content');
    expect(dialog).not.toHaveAttribute('aria-modal');
    expect(screen.getByText('Delete this row?')).toHaveAttribute('id', 'pc-title');
    expect(trigger).toHaveAttribute('aria-controls', 'pc-content');
  });

  it('drops aria-describedby without a description and aria-labelledby without a title', async () => {
    const user = userEvent.setup();
    render(<Fixture description={false} title={false} />);
    await user.click(screen.getByRole('button', { name: 'Delete' }));

    const dialog = screen.getByRole('alertdialog', { name: 'Confirm delete' });
    expect(dialog).not.toHaveAttribute('aria-describedby');
    expect(dialog).not.toHaveAttribute('aria-labelledby');
  });

  it('lets consumer aria props win on the content', async () => {
    const user = userEvent.setup();
    render(
      <Popconfirm>
        <PopconfirmTrigger>Open</PopconfirmTrigger>
        <PopconfirmContent aria-labelledby="external" role="dialog">
          <PopconfirmTitle>Title</PopconfirmTitle>
        </PopconfirmContent>
      </Popconfirm>,
    );
    await user.click(screen.getByRole('button', { name: 'Open' }));
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-labelledby', 'external');
  });

  it('moves focus to the first action (cancel) on open and back to the trigger on close', async () => {
    const user = userEvent.setup();
    render(<Fixture />);
    const trigger = screen.getByRole('button', { name: 'Delete' });
    await user.click(trigger);
    expect(screen.getByRole('button', { name: 'No' })).toHaveFocus();

    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument());
    expect(trigger).toHaveFocus();
  });

  it('confirms synchronously: calls onConfirm once and closes', async () => {
    const user = userEvent.setup();
    const onConfirm = jest.fn();
    const onOpenChange = jest.fn();
    render(<Fixture onConfirm={onConfirm} onOpenChange={onOpenChange} />);
    await user.click(screen.getByRole('button', { name: 'Delete' }));
    await user.click(screen.getByRole('button', { name: 'Yes' }));

    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onConfirm).toHaveBeenCalledWith();
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });

  it('cancels: calls onCancel (not onConfirm) and closes', async () => {
    const user = userEvent.setup();
    const onConfirm = jest.fn();
    const onCancel = jest.fn();
    render(<Fixture onConfirm={onConfirm} onCancel={onCancel} />);
    await user.click(screen.getByRole('button', { name: 'Delete' }));
    await user.click(screen.getByRole('button', { name: 'No' }));

    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onConfirm).not.toHaveBeenCalled();
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });

  it('does not call onCancel on Escape or outside press', async () => {
    const user = userEvent.setup();
    const onCancel = jest.fn();
    const onOpenChange = jest.fn();
    render(
      <>
        <button type="button">Outside</button>
        <Fixture onCancel={onCancel} onOpenChange={onOpenChange} />
      </>,
    );
    await user.click(screen.getByRole('button', { name: 'Delete' }));
    await user.keyboard('{Escape}');
    await user.click(screen.getByRole('button', { name: 'Delete' }));
    await user.click(screen.getByRole('button', { name: 'Outside' }));

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(onCancel).not.toHaveBeenCalled();
    expect(onOpenChange.mock.calls).toEqual([[true], [false], [true], [false]]);
  });

  it('keeps the content open while an async confirm is pending, then closes when it resolves', async () => {
    const user = userEvent.setup();
    const request = deferred();
    const onConfirm = jest.fn(() => request.promise);
    render(<Fixture onConfirm={onConfirm} />);
    await user.click(screen.getByRole('button', { name: 'Delete' }));
    await user.click(screen.getByRole('button', { name: 'Yes' }));

    const confirm = screen.getByRole('button', { name: 'Deleting' });
    expect(confirm).toHaveAttribute('aria-busy', 'true');
    expect(confirm).toHaveAttribute('data-loading', '');
    expect(screen.getByRole('alertdialog')).toBeInTheDocument();

    // Clicks while pending do not start a second confirm.
    await user.click(confirm);
    expect(onConfirm).toHaveBeenCalledTimes(1);

    await act(async () => request.resolve());
    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument());
  });

  it('stays open and leaves the pending state when the async confirm rejects', async () => {
    const user = userEvent.setup();
    const request = deferred();
    render(<Fixture onConfirm={() => request.promise} />);
    await user.click(screen.getByRole('button', { name: 'Delete' }));
    await user.click(screen.getByRole('button', { name: 'Yes' }));

    await act(async () => request.reject(new Error('nope')));
    expect(screen.getByRole('alertdialog')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Yes' })).not.toHaveAttribute('data-loading');
  });

  it('ignores a confirm that settles after the popconfirm was closed', async () => {
    const user = userEvent.setup();
    const request = deferred();
    const onOpenChange = jest.fn();
    render(<Fixture onConfirm={() => request.promise} onOpenChange={onOpenChange} />);
    await user.click(screen.getByRole('button', { name: 'Delete' }));
    await user.click(screen.getByRole('button', { name: 'Yes' }));
    await user.keyboard('{Escape}');
    await user.click(screen.getByRole('button', { name: 'Delete' }));

    // Reopened: not pending any more.
    expect(screen.getByRole('button', { name: 'Yes' })).not.toHaveAttribute('data-loading');
    onOpenChange.mockClear();
    await act(async () => request.resolve());
    expect(screen.getByRole('alertdialog')).toBeInTheDocument();
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it('lets a consumer onClick veto confirm and cancel with preventDefault', async () => {
    const user = userEvent.setup();
    const onConfirm = jest.fn();
    const onCancel = jest.fn();
    const veto = (event: React.MouseEvent) => event.preventDefault();
    render(
      <Popconfirm defaultOpen onConfirm={onConfirm} onCancel={onCancel}>
        <PopconfirmTrigger>Open</PopconfirmTrigger>
        <PopconfirmContent aria-label="Confirm">
          <PopconfirmCancel onClick={veto}>No</PopconfirmCancel>
          <PopconfirmConfirm onClick={veto}>Yes</PopconfirmConfirm>
        </PopconfirmContent>
      </Popconfirm>,
    );
    await user.click(screen.getByRole('button', { name: 'Yes' }));
    await user.click(screen.getByRole('button', { name: 'No' }));
    expect(onConfirm).not.toHaveBeenCalled();
    expect(onCancel).not.toHaveBeenCalled();
    expect(screen.getByRole('alertdialog')).toBeInTheDocument();
  });

  it('supports controlled open', async () => {
    const user = userEvent.setup();
    const Controlled = () => {
      const [open, setOpen] = useState(false);
      return (
        <>
          <span data-testid="state">{String(open)}</span>
          <Fixture open={open} onOpenChange={setOpen} />
        </>
      );
    };
    render(<Controlled />);
    await user.click(screen.getByRole('button', { name: 'Delete' }));
    expect(screen.getByTestId('state')).toHaveTextContent('true');
    await user.click(screen.getByRole('button', { name: 'Yes' }));
    expect(screen.getByTestId('state')).toHaveTextContent('false');
  });

  it('disables the trigger when disabled', async () => {
    const user = userEvent.setup();
    render(<Fixture disabled />);
    const trigger = screen.getByRole('button', { name: 'Delete' });
    expect(trigger).toBeDisabled();
    await user.click(trigger);
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });

  it('exposes state and actions through usePopconfirmContext', async () => {
    const user = userEvent.setup();
    const onConfirm = jest.fn();
    const Custom = () => {
      const { confirm, isOpen, isPending } = usePopconfirmContext();
      return (
        <button type="button" onClick={confirm} data-open={String(isOpen)} data-pending={String(isPending)}>
          Custom
        </button>
      );
    };
    render(
      <Popconfirm defaultOpen onConfirm={onConfirm}>
        <PopconfirmTrigger>Open</PopconfirmTrigger>
        <PopconfirmContent aria-label="Confirm">
          <Custom />
        </PopconfirmContent>
      </Popconfirm>,
    );
    const custom = screen.getByRole('button', { name: 'Custom' });
    expect(custom).toHaveAttribute('data-open', 'true');
    await user.click(custom);
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('throws when a part is used outside Popconfirm', () => {
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<PopconfirmTitle>Orphan</PopconfirmTitle>)).toThrow('Popconfirm components must be used within Popconfirm');
    spy.mockRestore();
  });

  it('attaches the parts to the compound root', () => {
    expect(Popconfirm.Trigger).toBe(PopconfirmTrigger);
    expect(Popconfirm.Content).toBe(PopconfirmContent);
    expect(Popconfirm.Title).toBe(PopconfirmTitle);
    expect(Popconfirm.Description).toBe(PopconfirmDescription);
    expect(Popconfirm.Confirm).toBe(PopconfirmConfirm);
    expect(Popconfirm.Cancel).toBe(PopconfirmCancel);
    expect(Popconfirm.Arrow).toBe(PopconfirmArrow);
    expect(Popconfirm.Root).toBe(Popconfirm);
  });
});
