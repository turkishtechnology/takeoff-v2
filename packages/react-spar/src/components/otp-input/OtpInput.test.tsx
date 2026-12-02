import userEvent from '@testing-library/user-event';
import { createRef, useState } from 'react';
import { axe } from 'vitest-axe';
import { describe, expect, it, vi } from 'vitest';

import { TakeoffSparProvider } from '../../provider';
import { render, screen } from '../../test-utils';
import { Field } from '../field';

import { OtpInput } from './index';

const boxes = () => screen.getAllByRole('textbox') as HTMLInputElement[];
const values = () => boxes().map(box => box.value);

describe('OtpInput (compound)', () => {
  describe('rendering', () => {
    it('renders six labelled boxes in one group by default', () => {
      const { container } = render(<OtpInput aria-label="Code" />);

      const root = screen.getByRole('group', { name: 'Code' });
      expect(root).toHaveClass('tk-otp-input');
      expect(root).toHaveAttribute('data-slot', 'root');
      expect(root).toHaveAttribute('data-size', 'base');

      const group = container.querySelector('.tk-otp-input-group');
      expect(group).toHaveAttribute('data-slot', 'root');
      expect(boxes()).toHaveLength(6);
      expect(boxes()[0]).toHaveClass('tk-otp-input-slot');
      expect(boxes()[0]).toHaveAttribute('data-slot', 'root');
      expect(boxes()[0]).toHaveAccessibleName('Character 1 of 6');
      expect(boxes()[5]).toHaveAccessibleName('Character 6 of 6');
    });

    it('renders length boxes and the size hook', () => {
      render(<OtpInput aria-label="Code" length={4} size="large" />);
      expect(boxes()).toHaveLength(4);
      expect(screen.getByRole('group')).toHaveAttribute('data-size', 'large');
    });

    it('composes groups, slots and a separator', () => {
      const { container } = render(
        <OtpInput aria-label="Code" length={4}>
          <OtpInput.Group>
            <OtpInput.Slot index={0} />
            <OtpInput.Slot index={1} />
          </OtpInput.Group>
          <OtpInput.Separator />
          <OtpInput.Group>
            <OtpInput.Slot index={2} />
            <OtpInput.Slot index={3} />
          </OtpInput.Group>
        </OtpInput>,
      );
      expect(container.querySelectorAll('.tk-otp-input-group')).toHaveLength(2);
      const separator = container.querySelector('.tk-otp-input-separator');
      expect(separator).toHaveAttribute('aria-hidden', 'true');
      expect(separator).toHaveAttribute('data-slot', 'root');
      expect(separator).toBeEmptyDOMElement();
      expect(boxes()).toHaveLength(4);
    });

    it('renders separator children in place of the default dash', () => {
      render(
        <OtpInput aria-label="Code" length={1}>
          <OtpInput.Slot index={0} />
          <OtpInput.Separator>·</OtpInput.Separator>
        </OtpInput>,
      );
      expect(screen.getByText('·')).toHaveClass('tk-otp-input-separator');
    });

    it('fills the slot label template and falls back on a blank one', () => {
      const { rerender } = render(<OtpInput aria-label="Code" length={2} slotLabel="Hane {index}/{length}" />);
      expect(boxes()[1]).toHaveAccessibleName('Hane 2/2');
      rerender(<OtpInput aria-label="Code" length={2} slotLabel="" />);
      expect(boxes()[1]).toHaveAccessibleName('Character 2 of 2');
    });

    it('passes Spar props through: type, obscure, placeholder and default value', () => {
      const { container } = render(<OtpInput aria-label="Code" length={3} type="alphanumeric" obscure placeholder="○" defaultValue="a1" />);
      const inputs = container.querySelectorAll<HTMLInputElement>('input');
      expect(inputs[0]).toHaveAttribute('type', 'password');
      expect(inputs[0]).toHaveAttribute('inputmode', 'text');
      expect(inputs[0]).toHaveAttribute('placeholder', '○');
      expect([...inputs].map(input => input.value)).toEqual(['a', '1', '']);
      expect(inputs[0]).toHaveAttribute('data-filled', '');
    });

    it('supports polymorphic parts and forwards refs', () => {
      const rootRef = createRef<HTMLElement>();
      const slotRef = createRef<HTMLInputElement>();
      const { container } = render(
        <OtpInput aria-label="Code" length={1} as="section" ref={rootRef}>
          <OtpInput.Group as="span">
            <OtpInput.Slot index={0} ref={slotRef} />
          </OtpInput.Group>
          <OtpInput.Separator as="i" />
        </OtpInput>,
      );
      expect(rootRef.current?.tagName).toBe('SECTION');
      expect(slotRef.current).toBe(boxes()[0]);
      expect(container.querySelector('.tk-otp-input-group')?.tagName).toBe('SPAN');
      expect(container.querySelector('.tk-otp-input-separator')?.tagName).toBe('I');
    });

    it('throws when parts are used outside the root', () => {
      vi.spyOn(console, 'error').mockImplementation(() => {});
      expect(() => render(<OtpInput.Group />)).toThrow(/OtpInput\.Group must be used within OtpInputProvider/);
      expect(() => render(<OtpInput.Separator />)).toThrow(/OtpInput\.Separator must be used within OtpInputProvider/);
      expect(() => render(<OtpInput.Slot index={0} />)).toThrow(/OtpInputSlot must be used within an OtpInput/);
      vi.restoreAllMocks();
    });
  });

  describe('behavior', () => {
    it('types, moves on and reports the value once per change, then completion', async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      const onValueComplete = vi.fn();
      render(<OtpInput aria-label="Code" length={4} onValueChange={onValueChange} onValueComplete={onValueComplete} />);

      await user.click(boxes()[0]!);
      await user.keyboard('12a34');
      expect(values()).toEqual(['1', '2', '3', '4']);
      expect(onValueChange).toHaveBeenCalledTimes(4);
      expect(onValueChange).toHaveBeenLastCalledWith('1234');
      expect(onValueComplete).toHaveBeenCalledTimes(1);
      expect(onValueComplete).toHaveBeenCalledWith('1234');
      expect(screen.getByRole('group')).toHaveAttribute('data-complete', '');
    });

    it('spreads a pasted code and deletes with Backspace', async () => {
      const user = userEvent.setup();
      render(<OtpInput aria-label="Code" />);
      await user.click(boxes()[0]!);
      await user.paste('123 456');
      expect(values()).toEqual(['1', '2', '3', '4', '5', '6']);
      await user.keyboard('{Backspace}{Backspace}');
      expect(values()).toEqual(['1', '2', '3', '4', '', '']);
      expect(boxes()[4]).toHaveFocus();
    });

    it('works controlled', async () => {
      const user = userEvent.setup();
      const Controlled = () => {
        const [code, setCode] = useState('9');
        return (
          <>
            <OtpInput aria-label="Code" length={3} value={code} onValueChange={setCode} />
            <output>{code}</output>
          </>
        );
      };
      render(<Controlled />);
      expect(values()).toEqual(['9', '', '']);
      await user.click(boxes()[1]!);
      await user.keyboard('8');
      expect(screen.getByRole('status')).toHaveTextContent('98');
      expect(values()).toEqual(['9', '8', '']);
    });

    it('inherits disabled, invalid and the label from Field', () => {
      render(
        <Field invalid disabled>
          <Field.Label>Verification code</Field.Label>
          <OtpInput length={2} />
          <Field.ErrorMessage>Wrong code</Field.ErrorMessage>
        </Field>,
      );
      const group = screen.getByRole('group', { name: 'Verification code' });
      expect(group).toHaveAttribute('data-invalid', '');
      expect(group).toHaveAttribute('data-disabled', '');
      for (const box of boxes()) {
        expect(box).toBeDisabled();
        expect(box).toHaveAccessibleDescription('Wrong code');
      }
    });

    it('submits the value with a name', async () => {
      const user = userEvent.setup();
      const { container } = render(<OtpInput aria-label="Code" length={2} name="code" />);
      await user.click(boxes()[0]!);
      await user.keyboard('42');
      expect(container.querySelector<HTMLInputElement>('input[type="hidden"][name="code"]')?.value).toBe('42');
    });
  });

  describe('customization', () => {
    it('merges className, classNames and slotProps onto each part', () => {
      const { container } = render(
        <OtpInput aria-label="Code" length={1} className="root-extra" classNames={{ root: 'root-slot' }} slotProps={{ root: { title: 'root' } }}>
          <OtpInput.Group classNames={{ root: 'group-slot' }} slotProps={{ root: { title: 'group' } }}>
            <OtpInput.Slot index={0} classNames={{ root: 'slot-slot' }} slotProps={{ root: { title: 'slot' } }} />
          </OtpInput.Group>
          <OtpInput.Separator classNames={{ root: 'separator-slot' }} slotProps={{ root: { title: 'separator' } }} />
        </OtpInput>,
      );
      const root = screen.getByRole('group');
      expect(root).toHaveClass('tk-otp-input', 'root-extra', 'root-slot');
      expect(root).toHaveAttribute('title', 'root');
      expect(container.querySelector('.tk-otp-input-group')).toHaveClass('group-slot');
      expect(container.querySelector('.tk-otp-input-group')).toHaveAttribute('title', 'group');
      expect(boxes()[0]).toHaveClass('tk-otp-input-slot', 'slot-slot');
      expect(boxes()[0]).toHaveAttribute('title', 'slot');
      expect(container.querySelector('.tk-otp-input-separator')).toHaveClass('separator-slot');
      expect(container.querySelector('.tk-otp-input-separator')).toHaveAttribute('title', 'separator');
    });

    it('applies provider theme layers beneath instance props', () => {
      render(
        <TakeoffSparProvider
          components={{
            OtpInput: { className: 'theme-root', defaultProps: { size: 'small', slotLabel: 'Kutu {index}' } },
            OtpInputSlot: { classNames: { root: 'theme-slot' } },
          }}
        >
          <OtpInput aria-label="Code" length={2} />
        </TakeoffSparProvider>,
      );
      const root = screen.getByRole('group');
      expect(root).toHaveClass('theme-root');
      expect(root).toHaveAttribute('data-size', 'small');
      expect(boxes()[0]).toHaveClass('theme-slot');
      expect(boxes()[0]).toHaveAccessibleName('Kutu 1');
    });
  });

  describe('accessibility', () => {
    it('has no a11y violations by default', async () => {
      const { container } = render(<OtpInput aria-label="Verification code" defaultValue="12" />);
      expect(await axe(container)).toHaveNoViolations();
    });

    it('has no a11y violations grouped inside an invalid Field', async () => {
      const { container } = render(
        <Field invalid>
          <Field.Label>PIN</Field.Label>
          <OtpInput length={4} obscure>
            <OtpInput.Group>
              <OtpInput.Slot index={0} />
              <OtpInput.Slot index={1} />
            </OtpInput.Group>
            <OtpInput.Separator />
            <OtpInput.Group>
              <OtpInput.Slot index={2} />
              <OtpInput.Slot index={3} />
            </OtpInput.Group>
          </OtpInput>
          <Field.ErrorMessage>Wrong PIN</Field.ErrorMessage>
        </Field>,
      );
      expect(await axe(container)).toHaveNoViolations();
    });
  });
});
