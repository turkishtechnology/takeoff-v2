/**
 * API table source-of-truth for the OtpInput docs page.
 *
 * Picked up by `apps/docs/scripts/generate-api-mdx.mjs`, which rewrites the
 * api-tables block in `otp-input.mdx` whenever this file or
 * `packages/react-spar/src/components/otp-input/types.ts` changes.
 */

const otpInputTypesFile = 'packages/react-spar/src/components/otp-input/types.ts';

const classNameOverride = {
  type: 'string',
  description: 'Appends custom classes to the root slot of this part.',
};

const dataSlotRoot = {
  attribute: 'data-slot="root"',
  appliedWhen: 'Always',
  purpose: 'Stable selector for wrapper styling on the root slot.',
};

export default {
  components: [
    {
      sourceFile: otpInputTypesFile,
      typeName: 'OtpInputProps',
      displayName: 'OtpInput',
      headingBase: 'otp-input',
      prependPropNames: ['children'],
      appendPropNames: ['className'],
      skipPropNames: ['ref'],
      propOverrides: {
        children: {
          type: 'React.ReactNode',
          description: '`OtpInput.Group` / `OtpInput.Slot` / `OtpInput.Separator` layout. When omitted, the root renders `length` boxes in one group.',
        },
        className: classNameOverride,
      },
      dataAttributes: [
        dataSlotRoot,
        {
          attribute: 'data-size',
          appliedWhen: 'Always',
          purpose: 'Reflects the resolved `size` (`small` | `base` | `large`); the recipe sizes the boxes from it.',
        },
        {
          attribute: 'data-complete',
          appliedWhen: 'The value has `length` characters',
          purpose: 'Styling hook for a full code (Spar-emitted).',
        },
        {
          attribute: 'data-invalid',
          appliedWhen: 'invalid (own prop or inherited from a surrounding `Field`)',
          purpose: 'Paints every box with the danger border (Spar-emitted).',
        },
        {
          attribute: 'data-disabled',
          appliedWhen: 'disabled (own prop or inherited from a surrounding `Field`)',
          purpose: 'Marks a disabled field (Spar-emitted).',
        },
        {
          attribute: 'data-readonly',
          appliedWhen: 'readOnly (own prop or inherited from a surrounding `Field`)',
          purpose: 'Marks a read-only field (Spar-emitted).',
        },
      ],
    },
    {
      sourceFile: otpInputTypesFile,
      typeName: 'OtpInputGroupProps',
      displayName: 'OtpInput.Group',
      headingBase: 'otp-input-group',
      prependPropNames: ['children'],
      appendPropNames: ['className'],
      skipPropNames: ['ref'],
      propOverrides: { className: classNameOverride },
      dataAttributes: [dataSlotRoot],
    },
    {
      sourceFile: otpInputTypesFile,
      typeName: 'OtpInputSlotProps',
      displayName: 'OtpInput.Slot',
      headingBase: 'otp-input-slot',
      appendPropNames: ['className'],
      skipPropNames: ['ref'],
      propOverrides: { className: classNameOverride },
      dataAttributes: [
        dataSlotRoot,
        {
          attribute: 'data-filled',
          appliedWhen: 'The box holds a character',
          purpose: 'Styling hook for a filled box (Spar-emitted).',
        },
      ],
    },
    {
      sourceFile: otpInputTypesFile,
      typeName: 'OtpInputSeparatorProps',
      displayName: 'OtpInput.Separator',
      headingBase: 'otp-input-separator',
      prependPropNames: ['children'],
      appendPropNames: ['className'],
      skipPropNames: ['ref'],
      propOverrides: { className: classNameOverride },
      dataAttributes: [dataSlotRoot],
    },
  ],
};
