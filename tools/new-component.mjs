#!/usr/bin/env node

/* eslint-disable no-console */

/**
 * Scaffolds every file a new component needs, so the component PR starts from a
 * green, contract-shaped skeleton instead of a copy-paste of a neighbour.
 *
 *   pnpm new:component <Name> [--category actions|navigation|feedback|content]
 *                             [--summary "Sentence ending with a period."]
 *                             [--no-spar] [--dry-run]
 *
 * `<Name>` is PascalCase (`DataGrid`). Folder and file names are derived from it
 * (`data-grid`, `DataGrid`). `--no-spar` skips the Spar primitive for
 * components the takeoff layer owns outright (Divider-style, "react-enhancement").
 *
 * Writes (never overwrites: aborts when any target exists):
 *   packages/spar/src/components/<Name>/                      primitive + test        (unless --no-spar)
 *   packages/react-spar/src/components/<kebab>/                wrapper, base, types, defaults, test, component.json
 *   packages/tokens/styles/recipes/_<kebab>.scss               recipe with `@mixin styles`
 *   apps/docs/docs/components/<kebab>.{mdx,api.config.mjs}     docs page + API config
 *   docs/contracts/<kebab>.md                                  contract skeleton
 *   .agents/skills/takeoff-<kebab>/SKILL.md                    usage skill
 *   .changeset/<kebab>-component.md                            minor changeset
 * then runs `pnpm gen` (shared lists) and the docs API generator.
 *
 * The docs API generator resolves types through the built packages, so run
 * `pnpm build` (or `pnpm --filter docs run build:deps`) once beforehand on a
 * fresh checkout.
 *
 * The skeleton is intentionally tiny but real: it type-checks, lints and passes
 * its own tests. Fill in the contract first, then grow the component.
 */

import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const CATEGORIES = ['actions', 'navigation', 'feedback', 'content'];

function fail(message) {
  console.error(`new:component: ${message}`);
  process.exit(1);
}

function lowerFirst(value) {
  return value.charAt(0).toLowerCase() + value.slice(1);
}

function parseArgs(argv) {
  const args = { name: undefined, category: 'content', summary: undefined, spar: true, dryRun: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--no-spar') args.spar = false;
    else if (arg === '--dry-run') args.dryRun = true;
    else if (arg === '--category') args.category = argv[++i];
    else if (arg === '--summary') args.summary = argv[++i];
    else if (arg.startsWith('--')) fail(`unknown flag ${arg}`);
    else if (!args.name) args.name = arg;
    else fail(`unexpected argument ${arg}`);
  }
  return args;
}

const args = parseArgs(process.argv.slice(2));

if (!args.name || !/^[A-Z][A-Za-z0-9]*$/.test(args.name)) {
  fail('give the component name in PascalCase, e.g. `pnpm new:component DataGrid`');
}
if (!CATEGORIES.includes(args.category)) fail(`--category must be one of ${CATEGORIES.join(', ')}`);

const Name = args.name;
const kebab = Name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
const words = kebab.replace(/-/g, ' ');
const summary = args.summary ?? `TODO: one sentence describing when to use ${words}.`;
if (!/^[A-Z].*\.$/.test(summary)) fail('--summary must start with a capital letter and end with a period');

const reactDir = `packages/react-spar/src/components/${kebab}`;
const sparDir = `packages/spar/src/components/${Name}`;

/** @type {Map<string, string>} */
const files = new Map();

// -------------------------------------------------------------------- Spar --
if (args.spar) {
  files.set(
    `${sparDir}/types.ts`,
    `import type { ElementType } from 'react';
import type { PolymorphicProps } from '../../types';

/**
 * Own props for ${Name} component
 */
export interface ${Name}OwnProps {
  /**
   * Marks the ${words} as disabled (exposed via data attribute for styling).
   * @defaultValue false
   */
  disabled?: boolean;
}

/**
 * Props for ${Name} component
 * @remarks TODO: describe the behaviour this primitive owns.
 */
export type ${Name}Props<T extends ElementType = 'div'> = PolymorphicProps<'div', T, ${Name}OwnProps>;
`,
  );
  files.set(
    `${sparDir}/${Name}.tsx`,
    `import type { ElementType } from 'react';
import type { ${Name}Props } from './types';

/**
 * TODO: one-line description of the headless ${words} primitive.
 */
export const ${Name} = <T extends ElementType = 'div'>({ as, disabled = false, children, ref, ...htmlProps }: ${Name}Props<T>) => {
  const Component = (as || 'div') as ElementType;

  return (
    <Component ref={ref} {...htmlProps} data-disabled={disabled ? '' : undefined}>
      {children}
    </Component>
  );
};

${Name}.displayName = '${Name}';
`,
  );
  files.set(
    `${sparDir}/index.ts`,
    `export { ${Name} } from './${Name}';
export type { ${Name}OwnProps, ${Name}Props } from './types';
`,
  );
  files.set(
    `${sparDir}/__tests__/${Name}.test.tsx`,
    `import { render, screen } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { ${Name} } from '../${Name}';

describe('${Name}', () => {
  it('renders a div by default', () => {
    render(<${Name}>content</${Name}>);

    expect(screen.getByText('content').tagName).toBe('DIV');
  });

  it('renders as a custom element', () => {
    render(<${Name} as="section">content</${Name}>);

    expect(screen.getByText('content').tagName).toBe('SECTION');
  });

  it('exposes data-disabled only when disabled', () => {
    const { rerender } = render(<${Name}>content</${Name}>);
    expect(screen.getByText('content')).not.toHaveAttribute('data-disabled');

    rerender(<${Name} disabled>content</${Name}>);
    expect(screen.getByText('content')).toHaveAttribute('data-disabled');
  });

  it('has no axe violations', async () => {
    const { container } = render(<${Name}>content</${Name}>);

    expect(await axe(container)).toHaveNoViolations();
  });
});
`,
  );
}

// ------------------------------------------------------------- react-spar --
files.set(
  `${reactDir}/component.json`,
  `${JSON.stringify(
    {
      $schema: '../../../../../tools/registry/component.schema.json',
      category: args.category,
      summary,
    },
    null,
    2,
  )}\n`,
);

files.set(
  `${reactDir}/base.ts`,
  `import { createComponentBase } from '../../core';

import type { ${Name}Props, ${Name}Slot } from './types';

${args.spar ? `// Wrapper over Spar's ${Name} primitive: the takeoff layer owns only the \`tk-${kebab}\` class hook.` : `// @archetype react-enhancement — no upstream Spar primitive for ${Name}; the takeoff layer owns the DOM.`}
export const ${Name}Base = createComponentBase<${Name}Props, ${Name}Slot>({
  name: '${Name}',
  slots: ['root'] as const,
  classes: { root: 'tk-${kebab}' },
});
`,
);

files.set(
  `${reactDir}/defaults.ts`,
  `// Defaults and user-facing strings for ${Name}. Every visible or accessible
// string belongs here so consumers can override it (see "User-facing strings"
// in docs/component-authoring-contract.md).
export {};
`,
);

files.set(
  `${reactDir}/index.ts`,
  `import { ${Name} } from './${Name}';

export { ${Name} };

export type { ${Name}Props, ${Name}Slot } from './types';
`,
);

if (args.spar) {
  files.set(
    `${reactDir}/types.ts`,
    `import type { ElementType } from 'react';
import type { ${Name}Props as Spar${Name}Props, PolymorphicProps } from '@turkish-technology/spar';

import type { ClassNamesMap, SlotPropsMap } from '../../core';

export type ${Name}Slot = 'root';

export interface ${Name}OwnProps {
  /** Per-slot extra classes. */
  classNames?: ClassNamesMap<${Name}Slot>;
  /** Per-slot HTML-attribute overrides. */
  slotProps?: SlotPropsMap<${Name}Slot>;
}

export type ${Name}Props<T extends ElementType = 'div'> = PolymorphicProps<
  'div',
  T,
  ${Name}OwnProps &
    // Inherit Spar ${Name}'s behaviour props. Excluded: none yet.
    Pick<Spar${Name}Props, 'children' | 'disabled'>
>;

declare module '../../core/theme' {
  interface ComponentThemeRegistry {
    ${Name}: import('../../core').ComponentThemeConfig<${Name}Props, ${Name}Slot>;
  }
}
`,
  );
  files.set(
    `${reactDir}/${Name}.tsx`,
    `import type { ElementType } from 'react';
import { ${Name} as Spar${Name} } from '@turkish-technology/spar';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { ${Name}Base } from './base';
import type { ${Name}Props, ${Name}Slot } from './types';

export const ${Name} = <T extends ElementType = 'div'>(props: ${Name}Props<T>) => {
  const theme = useComponentTheme('${Name}');

  const { rootAttrs, rest } = composeRootAttrs<${Name}Props<'div'>, ${Name}Slot>(${Name}Base, props as ${Name}Props<'div'>, theme);

  const { as, children, ref, ...sparProps } = rest;

  return (
    <Spar${Name} {...sparProps} as={as} ref={ref} {...rootAttrs}>
      {children}
    </Spar${Name}>
  );
};

${Name}.displayName = '${Name}';
`,
  );
} else {
  files.set(
    `${reactDir}/types.ts`,
    `import type { Ref } from 'react';

import type { ClassNamesMap, SlotPropsMap, TakeoffHTMLProps } from '../../core';

export type ${Name}Slot = 'root';

export interface ${Name}Props extends TakeoffHTMLProps<'div'> {
  /** Ref forwarded to the root div element. */
  ref?: Ref<HTMLDivElement>;
  /** Per-slot extra classes. */
  classNames?: ClassNamesMap<${Name}Slot>;
  /** Per-slot HTML-attribute overrides. */
  slotProps?: SlotPropsMap<${Name}Slot>;
}

declare module '../../core/theme' {
  interface ComponentThemeRegistry {
    ${Name}: import('../../core').ComponentThemeConfig<${Name}Props, ${Name}Slot>;
  }
}
`,
  );
  files.set(
    `${reactDir}/${Name}.tsx`,
    `import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { ${Name}Base } from './base';
import type { ${Name}Props, ${Name}Slot } from './types';

export const ${Name} = (props: ${Name}Props) => {
  const theme = useComponentTheme('${Name}');

  const { rootAttrs, rest } = composeRootAttrs<${Name}Props, ${Name}Slot>(${Name}Base, props, theme);

  const { children, ref, ...nativeProps } = rest;

  return (
    <div {...nativeProps} {...rootAttrs} ref={ref}>
      {children}
    </div>
  );
};

${Name}.displayName = '${Name}';
`,
  );
}

files.set(
  `${reactDir}/${Name}.test.tsx`,
  `import { createRef } from 'react';
import { axe } from 'vitest-axe';
import { describe, expect, it } from 'vitest';

import { TakeoffSparProvider } from '../../provider';
import { render, screen } from '../../test-utils';

import { ${Name} } from './${Name}';

describe('${Name}', () => {
  it('renders the root slot with its class hook', () => {
    render(<${Name}>content</${Name}>);

    const root = screen.getByText('content');
    expect(root).toHaveClass('tk-${kebab}');
    expect(root).toHaveAttribute('data-slot', 'root');
  });

  it('forwards the ref to the root element', () => {
    const ref = createRef<HTMLDivElement>();
    render(<${Name} ref={ref}>content</${Name}>);

    expect(ref.current).toBe(screen.getByText('content'));
  });

  it('layers theme classNames under the instance ones', () => {
    render(
      <TakeoffSparProvider components={{ ${Name}: { classNames: { root: 'theme-root' } } }}>
        <${Name} className="instance-root">content</${Name}>
      </TakeoffSparProvider>,
    );

    expect(screen.getByText('content')).toHaveClass('tk-${kebab}', 'theme-root', 'instance-root');
  });

  it('has no a11y violations', async () => {
    const { container } = render(<${Name}>content</${Name}>);

    expect(await axe(container)).toHaveNoViolations();
  });
});
`,
);

// ----------------------------------------------------------------- tokens --
files.set(
  `packages/tokens/styles/recipes/_${kebab}.scss`,
  `
// ---------------------------------------------------------------------------
// ${Name} recipe — apply to \`.tk-${kebab}\` root.
//
// Slots produced by the wrapper:
//
//   .tk-${kebab} — root
//
// State/variant attributes on root: none yet. Add each one to the contract
// (docs/contracts/${kebab}.md → Data attributes) before emitting it.
//

@mixin ${kebab} {
  display: block;
}

/// Emits every class this recipe styles. Included once, from the generated
/// \`styles/_recipes.scss\`. A new recipe leaves out a "Cascade position" line:
/// it lands after every existing recipe. See tools/registry/generate-registry.mjs.
@mixin styles {
  .tk-${kebab} {
    @include ${kebab};
  }
}
`,
);

// ------------------------------------------------------------------- docs --
files.set(
  `apps/docs/docs/components/${kebab}.api.config.mjs`,
  `/**
 * API table source-of-truth for the ${Name} docs page.
 *
 * Picked up by \`apps/docs/scripts/generate-api-mdx.mjs\`, which rewrites the
 * sibling \`${kebab}.mdx\` page whenever this file or
 * \`${reactDir}/types.ts\` changes.
 */

const ${lowerFirst(Name)}TypesFile = '${reactDir}/types.ts';

const dataSlot = slot => ({
  attribute: \`data-slot="\${slot}"\`,
  appliedWhen: 'Always',
  purpose: \`Stable selector for the \${slot} slot.\`,
});

export default {
  components: [
    {
      sourceFile: ${lowerFirst(Name)}TypesFile,
      typeName: '${Name}Props',
      displayName: '${Name}',
      headingBase: '${kebab}',
      appendPropNames: ['className'],
      skipPropNames: ['ref'],
      propOverrides: {
        className: {
          type: 'string',
          description: 'Appends custom classes to the root slot.',
        },
      },
      dataAttributes: [dataSlot('root')],
    },
  ],
};
`,
);

files.set(
  `apps/docs/docs/components/${kebab}.mdx`,
  `---
title: ${Name}
description: TODO — one or two sentences on what ${Name} is for.
sidebar_label: ${Name}
slug: /components/${kebab}
---

import LiveCode from '@site/src/components/LiveCode';
import { ${Name}, ReactSparDemoRoot } from '@site/src/components/ReactSparDocs';
import { ApiBadge } from '@site/src/components/ApiBadge';

export const ${lowerFirst(Name)}Scope = { ${Name} };

{/* prettier-ignore-start */}

export const playgroundDemo = String.raw\`
function PlaygroundDemo() {
  return <${Name}>${Name}</${Name}>;
}

render(<PlaygroundDemo />);
\`;

{/* prettier-ignore-end */}

# ${Name}

TODO: what \`${Name}\` is and when to reach for it.

## Usage

\`\`\`tsx
import { ${Name} } from '@takeoff-ui/react-spar';
\`\`\`

\`\`\`tsx
<${Name}>${Name}</${Name}>
\`\`\`

## Playground

<LiveCode
  code={playgroundDemo}
  noInline
  previewMinHeight={120}
  previewWrapper={ReactSparDemoRoot}
  scope={${lowerFirst(Name)}Scope}
/>

## API Reference

{/* api-tables:start (generated by apps/docs/scripts/generate-api-mdx.mjs - do not edit by hand) */}
{/* api-tables:end */}
`,
);

// --------------------------------------------------------------- contract --
files.set(
  `docs/contracts/${kebab}.md`,
  `# ${Name} contract

General rules:
[Component Authoring Contract](../component-authoring-contract.md).
Data-attribute rules:
[Data Attribute Vocabulary](../../packages/react-spar/docs/data-attribute-vocabulary.md).

> Status: skeleton from \`pnpm new:component\`. Fill every section, then delete
> this note, before implementing beyond the scaffold.

## Sources inspected

| Layer | File | Symbols |
| ----- | ---- | ------- |
| takeoff-ui Core | TODO | TODO |
| Spar primitive | ${args.spar ? `\`${sparDir}/${Name}.tsx\`` : 'none (react-enhancement)'} | ${args.spar ? `\`${Name}\`` : '-'} |
| react-spar wrapper | \`${reactDir}/${Name}.tsx\` | \`${Name}\` |

## Behavior ownership

| Behavior | Owner | Reason |
| -------- | ----- | ------ |
| TODO | ${args.spar ? 'Spar' : 'takeoff-spar'} | TODO |

## Public API

| API | Kind | Decision | Reason |
| --- | ---- | -------- | ------ |
| TODO | prop | TODO | TODO |

## Data attributes

- TODO: list every \`data-*\` attribute the component emits and who owns it.
`,
);

// ------------------------------------------------------------------ skill --
files.set(
  `.agents/skills/takeoff-${kebab}/SKILL.md`,
  `---
name: takeoff-${kebab}
description:
  TODO — use the ${Name} component from @takeoff-ui/react-spar to <what it
  does>. Use whenever building, importing, styling, or fixing a ${words} in a
  Takeoff / Spar React app.
---

# ${Name} — @takeoff-ui/react-spar

TODO: one paragraph on what \`${Name}\` is.

**When to use:** TODO.

## Quick start

\`\`\`tsx
import { ${Name} } from '@takeoff-ui/react-spar';

<${Name}>${Name}</${Name}>;
\`\`\`

## Key props

| Prop         | Type                                   | Default | Notes                                |
| ------------ | -------------------------------------- | ------- | ------------------------------------ |
| \`children\`   | \`ReactNode\`                            | —       | TODO.                                |${
    args.spar
      ? `
| \`disabled\`   | \`boolean\`                              | \`false\` | TODO.                                |`
      : ''
  }
| \`classNames\` | \`Partial<Record<${Name}Slot, string>>\` | —       | Classes for \`root\`.                  |
| \`slotProps\`  | \`SlotPropsMap<${Name}Slot>\`            | —       | Per-slot HTML attributes and styles. |

## Source

- Docs: \`apps/docs/docs/components/${kebab}.mdx\`
- Component: \`${reactDir}/\`
`,
);

// -------------------------------------------------------------- changeset --
const changesetPackages = ['@takeoff-ui/react-spar', '@takeoff-design/tokens'];
if (args.spar) changesetPackages.push('@turkish-technology/spar');
files.set(
  `.changeset/${kebab}-component.md`,
  `---
${changesetPackages.map(pkg => `'${pkg}': minor`).join('\n')}
---

Add the \`${Name}\` component. TODO: one user-facing sentence on what it does.
`,
);

// ------------------------------------------------------------------ write --
const conflicts = [...files.keys()].filter(path => existsSync(join(repoRoot, path)));
if (conflicts.length > 0) fail(`refusing to overwrite existing files:\n  ${conflicts.join('\n  ')}`);
if (existsSync(join(repoRoot, reactDir))) fail(`${reactDir} already exists`);

if (args.dryRun) {
  console.log(`Would create ${files.size} files:`);
  for (const path of files.keys()) console.log(`  ${path}`);
  process.exit(0);
}

for (const [path, content] of files) {
  const target = join(repoRoot, path);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, content);
}

function run(command, commandArgs) {
  console.log(`$ ${command} ${commandArgs.join(' ')}`);
  execFileSync(command, commandArgs, { cwd: repoRoot, stdio: 'inherit' });
}

run('pnpm', ['gen']);
run('node', ['apps/docs/scripts/generate-api-mdx.mjs']);
// The API generator emits unformatted tables for every docs page; prettier
// restores the committed formatting so only the new page shows up in the diff.
run('pnpm', ['exec', 'prettier', '--write', 'apps/docs/docs/components/*.mdx', ...[...files.keys()].filter(path => /\.(ts|tsx|mjs|json|md|mdx|scss)$/.test(path))]);

console.log(`
Scaffolded ${Name} (${files.size} files). Next:
  1. Fill docs/contracts/${kebab}.md (the contract comes before implementation).
  2. Grow the Spar primitive (if any), wrapper, recipe, docs demos and skill; resolve every TODO.
  3. Set the changeset summary (.changeset/${kebab}-component.md).
  4. Validate: see "Adding a component" in CONTRIBUTING.md.
`);
