import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe, toHaveNoViolations } from 'jest-axe';
import { Popconfirm, PopconfirmCancel, PopconfirmConfirm, PopconfirmContent, PopconfirmDescription, PopconfirmTitle, PopconfirmTrigger } from '../';

expect.extend(toHaveNoViolations);

afterEach(() => {
  act(() => {});
});

const Fixture = () => (
  <Popconfirm>
    <PopconfirmTrigger>Delete</PopconfirmTrigger>
    <PopconfirmContent>
      <PopconfirmTitle>Delete this row?</PopconfirmTitle>
      <PopconfirmDescription>This cannot be undone.</PopconfirmDescription>
      <PopconfirmCancel>No</PopconfirmCancel>
      <PopconfirmConfirm>Yes</PopconfirmConfirm>
    </PopconfirmContent>
  </Popconfirm>
);

describe('Popconfirm Accessibility', () => {
  it('has no violations when closed', async () => {
    const { container } = render(<Fixture />);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('has no violations when open', async () => {
    const user = userEvent.setup();
    render(<Fixture />);
    await user.click(screen.getByRole('button', { name: 'Delete' }));
    expect(await axe(document.body, { rules: { region: { enabled: false } } })).toHaveNoViolations();
  });

  it('is operable from the keyboard: Enter opens, Tab reaches confirm, Enter confirms', async () => {
    const user = userEvent.setup();
    const onConfirm = jest.fn();
    render(
      <Popconfirm onConfirm={onConfirm}>
        <PopconfirmTrigger>Delete</PopconfirmTrigger>
        <PopconfirmContent>
          <PopconfirmTitle>Delete this row?</PopconfirmTitle>
          <PopconfirmCancel>No</PopconfirmCancel>
          <PopconfirmConfirm>Yes</PopconfirmConfirm>
        </PopconfirmContent>
      </Popconfirm>,
    );
    await user.tab();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('button', { name: 'No' })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Yes' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Delete' })).toHaveFocus();
  });
});
