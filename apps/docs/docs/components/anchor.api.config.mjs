/**
 * API table source-of-truth for the Anchor docs page.
 *
 * Picked up by `apps/docs/scripts/generate-api-mdx.mjs`, which rewrites the
 * api-tables block in `anchor.mdx` whenever this file or
 * `packages/react-spar/src/components/anchor/types.ts` changes.
 */

const anchorTypesFile = 'packages/react-spar/src/components/anchor/types.ts';

const childrenOverride = description => ({
  type: 'React.ReactNode',
  description,
});

const classNameOverride = {
  type: 'string',
  description: 'Appends custom classes to the root slot of this part.',
};

const dataSlotRoot = {
  attribute: 'data-slot="root"',
  appliedWhen: 'Always',
  purpose: 'Stable selector for wrapper styling on the root slot.',
};

const dataSlotItem = {
  attribute: 'data-slot="item"',
  appliedWhen: 'Always',
  purpose: 'The `<li>` around the part (`tk-anchor-item`).',
};

export default {
  components: [
    {
      sourceFile: anchorTypesFile,
      typeName: 'AnchorProps',
      displayName: 'Anchor',
      headingBase: 'anchor',
      prependPropNames: ['children'],
      appendPropNames: ['className'],
      skipPropNames: ['ref'],
      propOverrides: {
        children: childrenOverride('`Anchor.Link` and `Anchor.Group` elements. Rendered inside the `list` slot (`<ul>`).'),
        className: classNameOverride,
      },
      dataAttributes: [
        dataSlotRoot,
        {
          attribute: 'data-slot="list"',
          appliedWhen: 'Always',
          purpose: 'The `<ul>` holding the links; draws the track.',
        },
        {
          attribute: 'data-size',
          appliedWhen: 'Always',
          purpose: 'Reflects the resolved `size` prop (`small` | `base` | `large`).',
        },
        {
          attribute: 'data-placement',
          appliedWhen: 'Always',
          purpose: 'Reflects the resolved `placement` prop (`start` | `end`): the side of the track and the indicator.',
        },
      ],
    },
    {
      sourceFile: anchorTypesFile,
      typeName: 'AnchorLinkProps',
      displayName: 'Anchor.Link',
      headingBase: 'anchor-link',
      prependPropNames: ['children'],
      appendPropNames: ['className'],
      skipPropNames: ['ref'],
      propOverrides: {
        children: childrenOverride('Link text. Rendered inside the `label` slot.'),
        className: classNameOverride,
      },
      dataAttributes: [
        dataSlotRoot,
        dataSlotItem,
        {
          attribute: 'data-slot="content"',
          appliedWhen: '`startContent` / `endContent` is set',
          purpose: 'The `aria-hidden` wrapper around the start or end content.',
        },
        {
          attribute: 'data-slot="label"',
          appliedWhen: 'Always',
          purpose: 'The link text.',
        },
        {
          attribute: 'data-active',
          appliedWhen: 'Its section is current',
          purpose: 'Set by Spar next to `aria-current="location"`; the recipe draws the pill and the indicator.',
        },
        {
          attribute: 'data-disabled',
          appliedWhen: '`disabled` is set',
          purpose: 'Set by Spar next to `aria-disabled`; the link has no `href`.',
        },
      ],
    },
    {
      sourceFile: anchorTypesFile,
      typeName: 'AnchorGroupProps',
      displayName: 'Anchor.Group',
      headingBase: 'anchor-group',
      prependPropNames: ['children'],
      appendPropNames: ['className'],
      skipPropNames: ['ref'],
      propOverrides: {
        children: childrenOverride('The sub-section `Anchor.Link`s (and deeper `Anchor.Group`s). Place it right after the link of its parent section.'),
        className: classNameOverride,
      },
      dataAttributes: [dataSlotRoot, dataSlotItem],
    },
  ],
};
