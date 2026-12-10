import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Stepper, useStepperContext, useStepperItemContext } from '../index';
import type { StepperItemProps, StepperProps } from '../types';

type StepDef = Partial<StepperItemProps> & { label: string; description?: string };

const Example = ({ steps, ...props }: Partial<StepperProps> & { steps?: StepDef[] }) => (
  <Stepper aria-label="Checkout" {...props}>
    {(steps ?? [{ label: 'Cart' }, { label: 'Address' }, { label: 'Payment' }]).map(({ label, description, ...item }) => (
      <Stepper.Item key={label} {...item}>
        <Stepper.Trigger>{label}</Stepper.Trigger>
        {description ? <Stepper.Description>{description}</Stepper.Description> : null}
      </Stepper.Item>
    ))}
  </Stepper>
);

const trigger = (name: string) => screen.getByRole('button', { name });

describe('Stepper', () => {
  it('renders an ordered list of steps with no data attributes', () => {
    const { container } = render(<Example />);
    const list = container.querySelector('ol');
    expect(list).toHaveAttribute('aria-label', 'Checkout');
    expect(list?.querySelectorAll('li')).toHaveLength(3);
    expect(container.innerHTML).not.toMatch(/data-/);
  });

  it('marks the active step with aria-current and starts at defaultActive', () => {
    render(<Example defaultActive={1} />);
    expect(trigger('Address')).toHaveAttribute('aria-current', 'step');
    expect(trigger('Cart')).not.toHaveAttribute('aria-current');
  });

  it('selects a step on press (uncontrolled) and reports it', async () => {
    const onActiveChange = vi.fn();
    const onStepClick = vi.fn();
    render(<Example onActiveChange={onActiveChange} onStepClick={onStepClick} />);
    await userEvent.click(trigger('Payment'));
    expect(onStepClick).toHaveBeenCalledWith({ index: 2, status: 'inactive' });
    expect(onActiveChange).toHaveBeenCalledWith(2);
    expect(trigger('Payment')).toHaveAttribute('aria-current', 'step');
  });

  it('re-emits onStepClick for the active step without changing it', async () => {
    const onActiveChange = vi.fn();
    const onStepClick = vi.fn();
    render(<Example onActiveChange={onActiveChange} onStepClick={onStepClick} />);
    await userEvent.click(trigger('Cart'));
    expect(onStepClick).toHaveBeenCalledWith({ index: 0, status: 'active' });
    expect(onActiveChange).not.toHaveBeenCalled();
  });

  it('only reports in controlled mode, and keeps the mode fixed', async () => {
    const onActiveChange = vi.fn();
    const { rerender } = render(<Example active={0} onActiveChange={onActiveChange} />);
    await userEvent.click(trigger('Address'));
    expect(onActiveChange).toHaveBeenCalledWith(1);
    expect(trigger('Cart')).toHaveAttribute('aria-current', 'step');
    rerender(<Example {...({ active: undefined } as Partial<StepperProps>)} onActiveChange={onActiveChange} />);
    expect(trigger('Cart')).toHaveAttribute('aria-current', 'step');
  });

  it('gates linear progression on the active step', async () => {
    const onActiveChange = vi.fn();
    render(<Example linear defaultActive={1} onActiveChange={onActiveChange} steps={[{ label: 'Cart' }, { label: 'Address', error: true }, { label: 'Payment' }]} />);
    expect(trigger('Payment')).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(trigger('Payment'));
    expect(onActiveChange).not.toHaveBeenCalled();
    expect(trigger('Cart')).not.toHaveAttribute('aria-disabled');
    await userEvent.click(trigger('Cart'));
    expect(onActiveChange).toHaveBeenCalledWith(0);
  });

  it('allows only the next step under linear progression', () => {
    render(<Example linear steps={[{ label: 'Cart' }, { label: 'Address' }, { label: 'Payment' }]} />);
    expect(trigger('Address')).not.toHaveAttribute('aria-disabled');
    expect(trigger('Payment')).toHaveAttribute('aria-disabled', 'true');
  });

  it('disables a disabled step and removes a non-clickable one from the tab order', async () => {
    const onStepClick = vi.fn();
    render(<Example onStepClick={onStepClick} steps={[{ label: 'Cart' }, { label: 'Address', disabled: true }, { label: 'Payment', isClickable: false }]} />);
    expect(trigger('Address')).toBeDisabled();
    expect(trigger('Payment')).toHaveAttribute('tabindex', '-1');
    await userEvent.click(trigger('Payment'));
    expect(onStepClick).not.toHaveBeenCalled();
  });

  it('links the description through aria-describedby and keeps it out of the name', () => {
    render(<Example steps={[{ label: 'Cart', description: 'Review items' }, { label: 'Address' }]} />);
    const description = screen.getByText('Review items');
    expect(description).toHaveAttribute('aria-hidden', 'true');
    expect(trigger('Cart')).toHaveAttribute('aria-describedby', description.id);
    expect(trigger('Address')).not.toHaveAttribute('aria-describedby');
  });

  it('locks the trigger type and lets a press handler cancel selection', async () => {
    const onActiveChange = vi.fn();
    render(
      <Stepper onActiveChange={onActiveChange}>
        <Stepper.Item>
          <Stepper.Trigger>One</Stepper.Trigger>
        </Stepper.Item>
        <Stepper.Item>
          <Stepper.Trigger {...({ type: 'submit' } as object)} onClick={event => event.preventDefault()}>
            Two
          </Stepper.Trigger>
        </Stepper.Item>
      </Stepper>,
    );
    expect(trigger('Two')).toHaveAttribute('type', 'button');
    await userEvent.click(trigger('Two'));
    expect(onActiveChange).not.toHaveBeenCalled();
  });

  it('moves focus between enabled, clickable triggers with arrows, Home and End', async () => {
    render(<Example steps={[{ label: 'Cart' }, { label: 'Address', disabled: true }, { label: 'Payment' }, { label: 'Review', isClickable: false }, { label: 'Done' }]} />);
    trigger('Cart').focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(trigger('Payment')).toHaveFocus();
    await userEvent.keyboard('{End}');
    expect(trigger('Done')).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    expect(trigger('Done')).toHaveFocus();
    await userEvent.keyboard('{Home}');
    expect(trigger('Cart')).toHaveFocus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(trigger('Cart')).toHaveFocus();
  });

  it('uses ArrowUp / ArrowDown when vertical', async () => {
    render(<Example orientation="vertical" />);
    trigger('Cart').focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(trigger('Cart')).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    expect(trigger('Address')).toHaveFocus();
    await userEvent.keyboard('{ArrowUp}');
    expect(trigger('Cart')).toHaveFocus();
  });

  it('skips focus movement when the root keydown handler prevents it', async () => {
    render(<Example onKeyDown={event => event.preventDefault()} />);
    trigger('Cart').focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(trigger('Cart')).toHaveFocus();
  });

  it('ignores keys from a nested stepper', async () => {
    render(
      <Stepper>
        <Stepper.Item>
          <Stepper.Trigger>Outer 1</Stepper.Trigger>
        </Stepper.Item>
        <Stepper.Item>
          <Stepper.Trigger>Outer 2</Stepper.Trigger>
        </Stepper.Item>
        <li>
          <Stepper>
            <Stepper.Item>
              <Stepper.Trigger>Inner 1</Stepper.Trigger>
            </Stepper.Item>
            <Stepper.Item>
              <Stepper.Trigger>Inner 2</Stepper.Trigger>
            </Stepper.Item>
          </Stepper>
        </li>
      </Stepper>,
    );
    trigger('Inner 1').focus();
    await userEvent.keyboard('{End}');
    expect(trigger('Inner 2')).toHaveFocus();
    await userEvent.keyboard('{Home}');
    expect(trigger('Inner 1')).toHaveFocus();
  });

  it('does not count text nodes as steps', async () => {
    const onStepClick = vi.fn();
    render(
      <Stepper onStepClick={onStepClick}>
        text
        <Stepper.Item>
          <Stepper.Trigger>One</Stepper.Trigger>
        </Stepper.Item>
      </Stepper>,
    );
    await userEvent.click(trigger('One'));
    expect(onStepClick).toHaveBeenCalledWith({ index: 0, status: 'active' });
  });

  it('exposes the step state through the item context', () => {
    const Status = () => {
      const { status, index } = useStepperItemContext();
      return <span>{`${index}:${status}`}</span>;
    };
    const Active = () => <span>{`active:${useStepperContext().active}`}</span>;
    render(
      <Stepper defaultActive={1}>
        <Stepper.Item>
          <Status />
          <Active />
        </Stepper.Item>
        <Stepper.Item>
          <Status />
        </Stepper.Item>
      </Stepper>,
    );
    expect(screen.getByText('0:completed')).toBeInTheDocument();
    expect(screen.getByText('1:active')).toBeInTheDocument();
    expect(screen.getByText('active:1')).toBeInTheDocument();
  });

  it('throws outside a Stepper', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<Stepper.Item>x</Stepper.Item>)).toThrow('Stepper components must be used within a Stepper');
    expect(() =>
      render(
        <Stepper>
          <Stepper.Trigger>x</Stepper.Trigger>
        </Stepper>,
      ),
    ).toThrow('Stepper.Trigger and Stepper.Description must be used within a Stepper.Item');
    vi.restoreAllMocks();
  });
});
