import React from 'react';
import { render } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';
import { Stepper } from '../index';

expect.extend(toHaveNoViolations);

describe('Stepper accessibility', () => {
  it('has no axe violations', async () => {
    const { container } = render(
      <Stepper aria-label="Checkout" defaultActive={1} linear>
        <Stepper.Item>
          <Stepper.Trigger>Cart</Stepper.Trigger>
          <Stepper.Description>Review items</Stepper.Description>
        </Stepper.Item>
        <Stepper.Item error>
          <Stepper.Trigger>Address</Stepper.Trigger>
        </Stepper.Item>
        <Stepper.Item disabled>
          <Stepper.Trigger>Payment</Stepper.Trigger>
        </Stepper.Item>
      </Stepper>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
