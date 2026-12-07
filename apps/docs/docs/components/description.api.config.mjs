/**
 * API table source-of-truth for the Description docs page.
 *
 * Picked up by `apps/docs/scripts/generate-api-mdx.mjs`, which rewrites the
 * api-tables block in `description.mdx` whenever this file or
 * `packages/react-spar/src/components/description/types.ts` changes.
 */

const descriptionTypesFile = 'packages/react-spar/src/components/description/types.ts';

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

const part = (typeName, displayName, headingBase, description, dataAttributes = []) => ({
  sourceFile: descriptionTypesFile,
  typeName,
  displayName,
  headingBase,
  prependPropNames: ['children'],
  appendPropNames: ['className'],
  skipPropNames: ['ref'],
  propOverrides: {
    children: childrenOverride(description),
    className: classNameOverride,
  },
  dataAttributes: [dataSlotRoot, ...dataAttributes],
});

export default {
  components: [
    part('DescriptionProps', 'Description', 'description', '`Description.Item` elements, laid out row by row.', [
      {
        attribute: 'data-type',
        appliedWhen: 'Always',
        purpose: 'Reflects the resolved `type` prop (`unaligned` | `aligned`).',
      },
      {
        attribute: 'data-columns',
        appliedWhen: 'Always',
        purpose: 'Reflects the resolved `columns` prop (`1` – `4`); the recipe builds the grid tracks from it.',
      },
      {
        attribute: 'data-orientation',
        appliedWhen: 'Always',
        purpose: 'Reflects the resolved `orientation` prop (`horizontal` | `vertical`), the default for every item.',
      },
    ]),
    part('DescriptionItemProps', 'Description.Item', 'description-item', 'One `Description.Label` followed by one `Description.Value`.', [
      {
        attribute: 'data-orientation',
        appliedWhen: 'Always',
        purpose: 'The item’s resolved orientation: its own `orientation`, else the root’s.',
      },
    ]),
    part('DescriptionLabelProps', 'Description.Label', 'description-label', 'Label text, rendered in a `<dt>`.', [
      {
        attribute: 'data-slot="icon"',
        appliedWhen: '`icon` is set',
        purpose: 'The `aria-hidden` wrapper of the leading icon.',
      },
      {
        attribute: 'data-slot="separator"',
        appliedWhen: '`separator` is not empty',
        purpose: 'The `aria-hidden` text after the label (`:` by default).',
      },
    ]),
    part('DescriptionValueProps', 'Description.Value', 'description-value', 'Value content, rendered in a `<dd>` — text, a link, a badge, a copy button.'),
  ],
};
