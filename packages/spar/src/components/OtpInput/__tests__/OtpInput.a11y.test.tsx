import * as React from 'react';
import { render } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';
import { Field, FieldDescription, FieldErrorMessage, FieldLabel } from '../../Field';
import { OtpInput, OtpInputSlot } from '../index';

expect.extend(toHaveNoViolations);

const slots = (length: number) => Array.from({ length }, (_, index) => <OtpInputSlot key={index} index={index} />);

describe('OtpInput accessibility', () => {
  it('has no violations standalone with a partial value', async () => {
    const { container } = render(
      <OtpInput aria-label="Verification code" defaultValue="12">
        {slots(6)}
      </OtpInput>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });

  it('has no violations inside an invalid Field, obscured, with a form name', async () => {
    const { container } = render(
      <Field invalid required>
        <FieldLabel>PIN</FieldLabel>
        <OtpInput length={4} obscure name="pin">
          {slots(4)}
        </OtpInput>
        <FieldDescription>Four digits</FieldDescription>
        <FieldErrorMessage>Wrong PIN</FieldErrorMessage>
      </Field>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });

  it('has no violations when disabled', async () => {
    const { container } = render(
      <OtpInput aria-label="Code" length={4} disabled>
        {slots(4)}
      </OtpInput>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
