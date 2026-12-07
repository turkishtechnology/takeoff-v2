/**
 * API table source-of-truth for the Splitter docs page.
 *
 * Picked up by `apps/docs/scripts/generate-api-mdx.mjs`, which rewrites the
 * api-tables block in `splitter.mdx` whenever this file or
 * `packages/react-spar/src/components/splitter/types.ts` changes.
 */

const splitterTypesFile = 'packages/react-spar/src/components/splitter/types.ts';

const classNameOverride = {
  type: 'string',
  description: 'Appends custom classes to the root slot of this part.',
};

const dataSlotRoot = {
  attribute: 'data-slot="root"',
  appliedWhen: 'Always',
  purpose: 'Stable selector for wrapper styling on the root slot.',
};

const dataType = {
  attribute: 'data-type',
  appliedWhen: 'Always',
  purpose: 'Reflects the resolved `type` (`basic` | `divided`). Emitted by the wrapper.',
};

const dataOrientation = {
  attribute: 'data-orientation',
  appliedWhen: 'Always',
  purpose: '`horizontal` (side-by-side panels) or `vertical` (stacked). Emitted by Spar.',
};

const part = ({ typeName, displayName, headingBase, children, dataAttributes }) => ({
  sourceFile: splitterTypesFile,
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
  dataAttributes,
});

export default {
  components: [
    part({
      typeName: 'SplitterProps',
      displayName: 'Splitter',
      headingBase: 'splitter',
      children: 'Panels with a `Splitter.Handle` between each pair.',
      dataAttributes: [
        dataSlotRoot,
        dataType,
        dataOrientation,
        {
          attribute: 'data-disabled',
          appliedWhen: 'When `disabled` is true.',
          purpose: 'Theme hook for a splitter whose handles are all disabled. Emitted by Spar.',
        },
      ],
    }),
    part({
      typeName: 'SplitterPanelProps',
      displayName: 'Splitter.Panel',
      headingBase: 'splitter-panel',
      children: 'The panel content.',
      dataAttributes: [
        dataSlotRoot,
        {
          attribute: 'data-collapsed',
          appliedWhen: 'While a collapsible panel is at 0.',
          purpose: 'Theme hook for a collapsed panel. Emitted by Spar.',
        },
      ],
    }),
    part({
      typeName: 'SplitterHandleProps',
      displayName: 'Splitter.Handle',
      headingBase: 'splitter-handle',
      dataAttributes: [
        dataSlotRoot,
        {
          attribute: 'data-slot="separator"',
          appliedWhen: 'Always',
          purpose: 'The `role="separator"` element: the line and its hit area.',
        },
        {
          attribute: 'data-slot="thumb"',
          appliedWhen: 'Always',
          purpose: 'The marker (`basic`) or grip pill (`divided`) on the line.',
        },
        {
          attribute: 'data-slot="collapse-button"',
          appliedWhen: 'While a neighbouring panel is `collapsible`.',
          purpose: 'The chevron buttons; each carries `data-direction` (`start` | `end`).',
        },
        dataType,
        dataOrientation,
        {
          attribute: 'data-dragging',
          appliedWhen: 'While a pointer drags the handle.',
          purpose: 'Theme hook for the drag state. Emitted by Spar.',
        },
        {
          attribute: 'data-disabled',
          appliedWhen: 'When the handle or the splitter is disabled.',
          purpose: 'Theme hook for the disabled state. Emitted by Spar.',
        },
      ],
    }),
  ],
};
