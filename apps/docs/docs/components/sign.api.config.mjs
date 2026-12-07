/**
 * API table source-of-truth for the Sign docs page.
 *
 * Picked up by `apps/docs/scripts/generate-api-mdx.mjs`, which rewrites the
 * api-tables block in `sign.mdx` whenever this file or
 * `packages/react-spar/src/components/sign/types.ts` changes.
 */

const signTypesFile = 'packages/react-spar/src/components/sign/types.ts';

export default {
  components: [
    {
      sourceFile: signTypesFile,
      typeName: 'SignProps',
      displayName: 'Sign',
      headingBase: 'sign',
      prependPropNames: ['children'],
      appendPropNames: ['className'],
      skipPropNames: ['ref'],
      propOverrides: {
        children: {
          type: 'React.ReactNode',
          description: "The icon — an `svg`, icon component or `img`. Replaces the status variant's default icon.",
        },
        className: {
          type: 'string',
          description: 'Appends custom classes to the root slot.',
        },
      },
      dataAttributes: [
        {
          attribute: 'data-slot="root"',
          appliedWhen: 'Always',
          purpose: 'Stable selector for wrapper styling on the root slot.',
        },
        {
          attribute: 'data-variant',
          appliedWhen: 'Always',
          purpose: 'Reflects the resolved `variant` prop.',
        },
        {
          attribute: 'data-type',
          appliedWhen: 'Always',
          purpose: 'Reflects the resolved `appearance` prop (`filled` | `filledLight` | `light` | `outlined` | `outlinedLight`).',
        },
        {
          attribute: 'data-size',
          appliedWhen: 'Always',
          purpose: 'Reflects the resolved `size` prop (`xxsmall` … `xxlarge`).',
        },
        {
          attribute: 'data-rounded',
          appliedWhen: '`rounded` is true',
          purpose: 'Fully rounded (circular) box.',
        },
        {
          attribute: 'data-slot="icon"',
          appliedWhen: 'A default or custom icon is rendered',
          purpose: 'The `aria-hidden` icon wrapper, sized per `size`.',
        },
      ],
    },
  ],
};
