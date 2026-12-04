/**
 * API table source-of-truth for the MeterGroup docs page.
 *
 * Picked up by `apps/docs/scripts/generate-api-mdx.mjs`, which rewrites the
 * api-tables block in `meter-group.mdx` whenever this file or
 * `packages/react-spar/src/components/meter-group/types.ts` changes.
 */

const meterGroupTypesFile = 'packages/react-spar/src/components/meter-group/types.ts';

const classNameOverride = {
  type: 'string',
  description: 'Appends custom classes to the root slot of this part.',
};

const dataSlot = slot => ({
  attribute: `data-slot="${slot}"`,
  appliedWhen: 'Always',
  purpose: slot === 'root' ? 'Stable selector for wrapper styling on the root slot.' : `Stable selector for the internal \`${slot}\` slot.`,
});

const dataVariant = owner => ({
  attribute: 'data-variant',
  appliedWhen: 'Always',
  purpose: `On each ${owner}: the item colour (\`info\` | \`success\` | \`danger\` | \`warning\` | \`purple\` | \`dark\`).`,
});

const part = (typeName, displayName, headingBase, { children, dataAttributes = [] } = {}) => ({
  sourceFile: meterGroupTypesFile,
  typeName,
  displayName,
  headingBase,
  prependPropNames: children ? ['children'] : [],
  appendPropNames: ['className'],
  skipPropNames: ['ref'],
  propOverrides: {
    ...(children ? { children: { type: 'React.ReactNode', description: children } } : {}),
    className: classNameOverride,
  },
  dataAttributes: [dataSlot('root'), ...dataAttributes],
});

export default {
  components: [
    {
      ...part('MeterGroupProps', 'MeterGroup', 'meter-group', {
        children:
          '`MeterGroup.Rail` with `MeterGroup.Legend` or `MeterGroup.Cards` before or after it. When omitted, renders `MeterGroup.Legend` then `MeterGroup.Rail` (the rail first when vertical).',
        dataAttributes: [
          { attribute: 'data-orientation', appliedWhen: 'Always', purpose: 'Reflects the resolved `orientation` prop (`horizontal` | `vertical`).' },
          { attribute: 'data-size', appliedWhen: 'Always', purpose: 'Reflects the resolved `size` prop (`small` | `base` | `large`).' },
        ],
      }),
      prependPropNames: ['children', 'value'],
    },
    part('MeterGroupRailProps', 'MeterGroup.Rail', 'meter-group-rail', {
      dataAttributes: [dataSlot('segment'), dataVariant('segment')],
    }),
    part('MeterGroupLegendProps', 'MeterGroup.Legend', 'meter-group-legend', {
      children: '`MeterGroup.LegendItem`s. When omitted inside a `MeterGroup`, renders one item per value.',
      dataAttributes: [{ attribute: 'data-orientation', appliedWhen: 'Always', purpose: 'The resolved item layout (`horizontal` | `vertical`).' }],
    }),
    part('MeterGroupLegendItemProps', 'MeterGroup.LegendItem', 'meter-group-legend-item', {
      children: 'Label text.',
      dataAttributes: [
        dataSlot('marker'),
        dataVariant('item'),
        { attribute: 'data-marker', appliedWhen: 'Always', purpose: 'The marker drawn (`circle` | `square` | `line`, or `icon` when an `icon` is given).' },
      ],
    }),
    part('MeterGroupCardsProps', 'MeterGroup.Cards', 'meter-group-cards', {
      dataAttributes: [dataSlot('card'), dataVariant('card'), dataSlot('card-label'), dataSlot('card-value'), dataSlot('card-unit'), dataSlot('card-icon')],
    }),
  ],
};
