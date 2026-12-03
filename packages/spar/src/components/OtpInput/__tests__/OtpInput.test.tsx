import * as React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Field, FieldDescription, FieldErrorMessage, FieldLabel } from '../../Field';
import { OtpInput, OtpInputSlot, useOtpInputContext, type OtpInputProps } from '../index';

const Code = ({ length = 4, ...props }: Partial<OtpInputProps>) => (
  <OtpInput aria-label="Code" length={length} {...props}>
    {Array.from({ length }, (_, index) => (
      <OtpInputSlot key={index} index={index} />
    ))}
  </OtpInput>
);

const boxes = () => screen.getAllByRole('textbox') as HTMLInputElement[];
const values = () => boxes().map(box => box.value);

describe('OtpInput', () => {
  describe('rendering', () => {
    it('renders a named group of labelled boxes', () => {
      render(<Code />);
      expect(screen.getByRole('group', { name: 'Code' })).toBeInTheDocument();
      expect(boxes().map(box => box.getAttribute('aria-label'))).toEqual(['Character 1 of 4', 'Character 2 of 4', 'Character 3 of 4', 'Character 4 of 4']);
    });

    it('sets one-time-code autocomplete on the first box only, and numeric input mode', () => {
      render(<Code />);
      const [first, second] = boxes();
      expect(first).toHaveAttribute('autocomplete', 'one-time-code');
      expect(second).toHaveAttribute('autocomplete', 'off');
      expect(first).toHaveAttribute('inputmode', 'numeric');
      expect(first).toHaveAttribute('type', 'text');
    });

    it('uses text input mode for letters, password boxes when obscured, and a placeholder', () => {
      const { container } = render(<Code type="alphanumeric" obscure placeholder="○" />);
      const first = container.querySelector('input')!;
      expect(first).toHaveAttribute('inputmode', 'text');
      expect(first).toHaveAttribute('type', 'password');
      expect(first).toHaveAttribute('placeholder', '○');
    });

    it('shows the default value and marks filled boxes and completion', () => {
      render(<Code defaultValue="12" />);
      expect(values()).toEqual(['1', '2', '', '']);
      expect(boxes()[0]).toHaveAttribute('data-filled', '');
      expect(boxes()[2]).not.toHaveAttribute('data-filled');
      expect(screen.getByRole('group')).not.toHaveAttribute('data-complete');
    });

    it('marks a full value complete', () => {
      render(<Code defaultValue="1234" />);
      expect(screen.getByRole('group')).toHaveAttribute('data-complete', '');
    });

    it('drops rejected and extra characters from value and defaultValue', () => {
      const { rerender } = render(<Code defaultValue="1a2b345" />);
      expect(values()).toEqual(['1', '2', '3', '4']);
      rerender(<Code value="x9" onValueChange={() => {}} />);
      expect(values()).toEqual(['9', '', '', '']);
    });

    it('uses a custom slot label and supports polymorphic parts', () => {
      render(
        <OtpInput aria-label="Code" length={1} as="section" getSlotLabel={(index, length) => `Box ${index}/${length}`}>
          <OtpInputSlot index={0} data-testid="box" />
        </OtpInput>,
      );
      expect(screen.getByRole('group').tagName).toBe('SECTION');
      expect(screen.getByLabelText('Box 0/1')).toBe(screen.getByTestId('box'));
    });

    it('forwards object and callback refs to boxes', () => {
      const objectRef = React.createRef<HTMLInputElement>();
      const callbackRef = jest.fn();
      render(
        <OtpInput aria-label="Code" length={2}>
          <OtpInputSlot index={0} ref={objectRef} />
          <OtpInputSlot index={1} ref={callbackRef} />
        </OtpInput>,
      );
      expect(objectRef.current).toBe(boxes()[0]);
      expect(callbackRef).toHaveBeenCalledWith(boxes()[1]);
    });

    it('throws when a slot is used outside OtpInput', () => {
      jest.spyOn(console, 'error').mockImplementation(() => {});
      expect(() => render(<OtpInputSlot index={0} />)).toThrow('OtpInputSlot must be used within an OtpInput');
      jest.restoreAllMocks();
    });

    it('exposes the context to custom parts', () => {
      const Probe = () => <span>{useOtpInputContext().value}</span>;
      render(
        <OtpInput aria-label="Code" defaultValue="42">
          <Probe />
        </OtpInput>,
      );
      expect(screen.getByText('42')).toBeInTheDocument();
    });
  });

  describe('typing', () => {
    it('fills a box and moves to the next one', async () => {
      const user = userEvent.setup();
      const onValueChange = jest.fn();
      render(<Code onValueChange={onValueChange} />);
      await user.click(boxes()[0]!);
      await user.keyboard('12');
      expect(values()).toEqual(['1', '2', '', '']);
      expect(boxes()[2]).toHaveFocus();
      expect(onValueChange).toHaveBeenLastCalledWith('12');
      expect(onValueChange).toHaveBeenCalledTimes(2);
    });

    it('ignores rejected characters', async () => {
      const user = userEvent.setup();
      const onValueChange = jest.fn();
      render(<Code onValueChange={onValueChange} />);
      await user.click(boxes()[0]!);
      await user.keyboard('a');
      expect(values()).toEqual(['', '', '', '']);
      expect(onValueChange).not.toHaveBeenCalled();
      expect(boxes()[0]).toHaveFocus();
    });

    it('accepts letters by type', async () => {
      const user = userEvent.setup();
      render(<Code type="alphabetic" />);
      await user.click(boxes()[0]!);
      await user.keyboard('a1B');
      expect(values()).toEqual(['a', 'B', '', '']);
    });

    it('fires onValueComplete once when the last box fills, and stays on it', async () => {
      const user = userEvent.setup();
      const onValueComplete = jest.fn();
      render(<Code onValueComplete={onValueComplete} />);
      await user.click(boxes()[0]!);
      await user.keyboard('1234');
      expect(onValueComplete).toHaveBeenCalledTimes(1);
      expect(onValueComplete).toHaveBeenCalledWith('1234');
      expect(boxes()[3]).toHaveFocus();
    });

    it('replaces the character of a filled box', async () => {
      const user = userEvent.setup();
      render(<Code defaultValue="1234" />);
      await user.click(boxes()[1]!);
      await user.keyboard('9');
      expect(values()).toEqual(['1', '9', '3', '4']);
      expect(boxes()[2]).toHaveFocus();
    });

    it('moves on when the typed character equals the current one', async () => {
      const user = userEvent.setup();
      const onValueChange = jest.fn();
      render(<Code defaultValue="1234" onValueChange={onValueChange} />);
      await user.click(boxes()[1]!);
      await user.keyboard('2');
      expect(boxes()[2]).toHaveFocus();
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it('keeps the new character when the caret sat on either side of the old one', () => {
      render(<Code defaultValue="12" />);
      fireEvent.change(boxes()[1]!, { target: { value: '27' } });
      expect(values()).toEqual(['1', '7', '', '']);
      fireEvent.change(boxes()[1]!, { target: { value: '57' } });
      expect(values()).toEqual(['1', '5', '', '']);
    });

    it('moves focus from a box past the first empty one to the first empty one', async () => {
      const user = userEvent.setup();
      render(<Code defaultValue="1" />);
      await user.click(boxes()[3]!);
      expect(boxes()[1]).toHaveFocus();
    });

    it('selects the character of a focused box', async () => {
      const user = userEvent.setup();
      render(<Code defaultValue="12" />);
      await user.click(boxes()[0]!);
      expect(boxes()[0]!.selectionStart).toBe(0);
      expect(boxes()[0]!.selectionEnd).toBe(1);
    });
  });

  describe('deleting', () => {
    it('Backspace on a filled box removes it and shifts later characters left', async () => {
      const user = userEvent.setup();
      render(<Code defaultValue="1234" />);
      await user.click(boxes()[1]!);
      await user.keyboard('{Backspace}');
      expect(values()).toEqual(['1', '3', '4', '']);
      expect(boxes()[1]).toHaveFocus();
    });

    it('Backspace on an empty box removes the previous character and moves back', async () => {
      const user = userEvent.setup();
      render(<Code defaultValue="12" />);
      await user.click(boxes()[2]!);
      await user.keyboard('{Backspace}');
      expect(values()).toEqual(['1', '', '', '']);
      expect(boxes()[1]).toHaveFocus();
    });

    it('Backspace on the first empty box does nothing', async () => {
      const user = userEvent.setup();
      const onValueChange = jest.fn();
      render(<Code onValueChange={onValueChange} />);
      await user.click(boxes()[0]!);
      await user.keyboard('{Backspace}');
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it('Delete removes the focused character without moving', async () => {
      const user = userEvent.setup();
      render(<Code defaultValue="123" />);
      await user.click(boxes()[0]!);
      await user.keyboard('{Delete}');
      expect(values()).toEqual(['2', '3', '', '']);
      expect(boxes()[0]).toHaveFocus();
      await user.click(boxes()[2]!);
      await user.keyboard('{Delete}');
      expect(values()).toEqual(['2', '3', '', '']);
    });

    it('an emptied box (mobile delete) removes its character', () => {
      render(<Code defaultValue="12" />);
      fireEvent.change(boxes()[0]!, { target: { value: '' } });
      expect(values()).toEqual(['2', '', '', '']);
    });
  });

  describe('navigation', () => {
    it('moves with arrows, Home and End within the reachable boxes', async () => {
      const user = userEvent.setup();
      render(<Code defaultValue="12" />);
      await user.click(boxes()[0]!);
      await user.keyboard('{ArrowRight}');
      expect(boxes()[1]).toHaveFocus();
      await user.keyboard('{End}');
      expect(boxes()[2]).toHaveFocus();
      await user.keyboard('{ArrowRight}');
      expect(boxes()[2]).toHaveFocus();
      await user.keyboard('{ArrowLeft}');
      expect(boxes()[1]).toHaveFocus();
      await user.keyboard('{Home}');
      expect(boxes()[0]).toHaveFocus();
      await user.keyboard('{ArrowLeft}');
      expect(boxes()[0]).toHaveFocus();
    });

    it('lets a consumer onKeyDown veto the built-in handling', async () => {
      const user = userEvent.setup();
      render(
        <OtpInput aria-label="Code" length={2} defaultValue="12">
          <OtpInputSlot index={0} onKeyDown={event => event.preventDefault()} />
          <OtpInputSlot index={1} />
        </OtpInput>,
      );
      await user.click(boxes()[0]!);
      await user.keyboard('{Backspace}');
      expect(values()).toEqual(['1', '2']);
    });
  });

  describe('paste and autofill', () => {
    it('fills from the focused box', async () => {
      const user = userEvent.setup();
      render(<Code length={6} defaultValue="1" />);
      await user.click(boxes()[1]!);
      await user.paste('2-3');
      expect(values()).toEqual(['1', '2', '3', '', '', '']);
      expect(boxes()[3]).toHaveFocus();
    });

    it('overwrites from the focused box and keeps later characters', async () => {
      const user = userEvent.setup();
      render(<Code length={6} defaultValue="123456" />);
      await user.click(boxes()[1]!);
      await user.paste('99');
      expect(values()).toEqual(['1', '9', '9', '4', '5', '6']);
    });

    it('replaces the whole value with a full-length code', async () => {
      const user = userEvent.setup();
      const onValueComplete = jest.fn();
      render(<Code defaultValue="12" onValueComplete={onValueComplete} />);
      await user.click(boxes()[2]!);
      await user.paste(' 98 76 ');
      expect(values()).toEqual(['9', '8', '7', '6']);
      expect(boxes()[3]).toHaveFocus();
      expect(onValueComplete).toHaveBeenCalledWith('9876');
    });

    it('ignores a paste without accepted characters', async () => {
      const user = userEvent.setup();
      const onValueChange = jest.fn();
      render(<Code onValueChange={onValueChange} />);
      await user.click(boxes()[0]!);
      await user.paste('abc');
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it('lets a consumer onPaste veto the built-in handling', async () => {
      const user = userEvent.setup();
      const onValueChange = jest.fn();
      render(
        <OtpInput aria-label="Code" length={2} onValueChange={onValueChange}>
          <OtpInputSlot index={0} onPaste={event => event.preventDefault()} />
          <OtpInputSlot index={1} />
        </OtpInput>,
      );
      await user.click(boxes()[0]!);
      await user.paste('12');
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it('spreads a multi-character autofill into the first box', () => {
      render(<Code />);
      fireEvent.change(boxes()[0]!, { target: { value: '4321' } });
      expect(values()).toEqual(['4', '3', '2', '1']);
    });
  });

  describe('controlled', () => {
    it('reports changes without applying them until the value prop changes', async () => {
      const user = userEvent.setup();
      const onValueChange = jest.fn();
      const { rerender } = render(<Code value="1" onValueChange={onValueChange} />);
      await user.click(boxes()[1]!);
      await user.keyboard('2');
      expect(onValueChange).toHaveBeenCalledWith('12');
      expect(values()).toEqual(['1', '', '', '']);
      rerender(<Code value="12" onValueChange={onValueChange} />);
      expect(values()).toEqual(['1', '2', '', '']);
    });

    it('does not report completion for a change the parent refuses', async () => {
      const user = userEvent.setup();
      const onValueComplete = jest.fn();
      render(<Code length={2} value="1" onValueChange={() => {}} onValueComplete={onValueComplete} />);
      await user.click(boxes()[1]!);
      await user.keyboard('2');
      expect(onValueComplete).not.toHaveBeenCalled();
    });
  });

  describe('states', () => {
    it('read-only boxes stay focusable but do not change', async () => {
      const user = userEvent.setup();
      const onValueChange = jest.fn();
      render(<Code readOnly defaultValue="12" onValueChange={onValueChange} />);
      expect(screen.getByRole('group')).toHaveAttribute('data-readonly', '');
      await user.click(boxes()[0]!);
      await user.keyboard('9{Backspace}{Delete}');
      await user.paste('33');
      fireEvent.change(boxes()[0]!, { target: { value: '' } });
      expect(onValueChange).not.toHaveBeenCalled();
      expect(boxes()[0]).toHaveFocus();
      expect(boxes()[0]).toHaveAttribute('readonly');
    });

    it('disables every box', () => {
      render(<Code disabled />);
      expect(screen.getByRole('group')).toHaveAttribute('data-disabled', '');
      for (const box of boxes()) expect(box).toBeDisabled();
    });

    it('flags invalid and required boxes', () => {
      render(<Code invalid required />);
      expect(screen.getByRole('group')).toHaveAttribute('data-invalid', '');
      expect(boxes()[0]).toHaveAttribute('aria-invalid', 'true');
      expect(boxes()[0]).toHaveAttribute('aria-required', 'true');
    });

    it('focuses the first box on mount with autoFocus', () => {
      render(<Code autoFocus />);
      expect(boxes()[0]).toHaveFocus();
    });
  });

  describe('Field', () => {
    it('inherits state, label and messages from a Field', () => {
      render(
        <Field invalid required>
          <FieldLabel>Verification code</FieldLabel>
          <OtpInput length={2}>
            <OtpInputSlot index={0} />
            <OtpInputSlot index={1} />
          </OtpInput>
          <FieldDescription>Sent by SMS</FieldDescription>
          <FieldErrorMessage>Wrong code</FieldErrorMessage>
        </Field>,
      );
      const group = screen.getByRole('group', { name: 'Verification code' });
      expect(group).toHaveAttribute('data-invalid', '');
      const [first, second] = boxes();
      expect(first).toHaveAttribute('aria-required', 'true');
      expect(first).toHaveAccessibleDescription('Wrong code');
      expect(second).toHaveAccessibleDescription('Wrong code');
      expect(screen.getByLabelText('Verification code', { selector: 'input' })).toBe(first);
      expect(second).not.toHaveAttribute('id');
    });

    it('describes the boxes by the Field description while valid, and lets direct props win', () => {
      render(
        <Field disabled>
          <FieldLabel>Code</FieldLabel>
          <OtpInput length={1} disabled={false} aria-label="Own name">
            <OtpInputSlot index={0} />
          </OtpInput>
          <FieldDescription>Sent by SMS</FieldDescription>
        </Field>,
      );
      expect(boxes()[0]).toHaveAccessibleDescription('Sent by SMS');
      expect(boxes()[0]).toBeEnabled();
      expect(screen.getByRole('group', { name: 'Own name' })).toBeInTheDocument();
    });
  });

  describe('form', () => {
    it('submits the value through a hidden input', async () => {
      const user = userEvent.setup();
      const { container } = render(<Code name="code" form="login" />);
      const hidden = container.querySelector('input[type="hidden"]') as HTMLInputElement;
      expect(hidden).toHaveAttribute('name', 'code');
      expect(hidden).toHaveAttribute('form', 'login');
      expect(hidden.value).toBe('');
      await user.click(boxes()[0]!);
      await user.keyboard('12');
      expect(hidden.value).toBe('12');
    });

    it('fires onValueComplete after the hidden input holds the full code', async () => {
      const user = userEvent.setup();
      let submitted: string | null = null;
      const { container } = render(<Code name="code" onValueComplete={() => (submitted = (container.querySelector('input[type="hidden"]') as HTMLInputElement).value)} />);
      await user.click(boxes()[0]!);
      await user.keyboard('1234');
      expect(submitted).toBe('1234');
    });

    it('renders no hidden input without a name', () => {
      const { container } = render(<Code />);
      expect(container.querySelector('input[type="hidden"]')).toBeNull();
    });
  });
});
