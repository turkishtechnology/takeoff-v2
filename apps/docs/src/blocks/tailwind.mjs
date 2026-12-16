/**
 * Turns the files of a block written with CSS Modules into the same block with
 * Tailwind v4 classes, and leaves the stylesheet out.
 *
 * Common declarations become the matching utility. Any other becomes an
 * arbitrary property such as `[stroke-width:1.5]`, so nothing is dropped. The
 * colours and spaces come from `@takeoff-design/tokens/tailwind/theme`.
 *
 * It supports the selectors blocks use: `.name`, `.name[data-x='y']` and
 * `[dir='rtl'] .name`, also inside `@container (max-width: …)`. Anything else
 * throws, which fails `gen:llms`.
 */

const KEYWORDS = {
  'display: flex': 'flex',
  'display: grid': 'grid',
  'display: block': 'block',
  'flex-direction: column': 'flex-col',
  'flex-wrap: wrap': 'flex-wrap',
  'flex: 1': 'flex-1',
  'flex-basis: 100%': 'basis-full',
  'align-items: center': 'items-center',
  'justify-content: space-between': 'justify-between',
  'position: relative': 'relative',
  'position: absolute': 'absolute',
  'position: static': 'static',
  'width: 100%': 'w-full',
  'margin-inline-start: auto': 'ms-auto',
  'list-style: none': 'list-none',
  'white-space: nowrap': 'whitespace-nowrap',
  'font-variant-numeric: tabular-nums': 'tabular-nums',
  'font-weight: var(--weight-regular)': 'font-normal',
  'font-weight: var(--weight-semibold)': 'font-semibold',
  'container-type: inline-size': '@container',
  'grid-row: 2': 'row-2',
  'grid-row: auto': 'row-auto',
  'grid-column: 1 / -1': 'col-span-full',
  'fill: none': 'fill-none',
  'transform: scaleX(-1)': '-scale-x-100',
};

const LENGTHS = { 'width': 'w', 'max-width': 'max-w', 'height': 'h', 'gap': 'gap', 'margin': 'm', 'padding': 'p', 'bottom': 'bottom', 'inset-inline': 'inset-x' };
const COLORS = { color: 'text', fill: 'fill', stroke: 'stroke' };

const arbitrary = value => value.replace(/\s*,\s*/gu, ',').replace(/ /gu, '_');

/** `0`, a spacing token or a `rem` length on Tailwind's 0.25rem scale. */
function lengthValue(value) {
  if (value === '0') return '0';
  const token = /^var\(--spacing-([\w-]+)\)$/u.exec(value);
  if (token) return token[1];
  const rem = /^([\d.]+)rem$/u.exec(value);
  return rem && Number.isInteger(rem[1] * 4) ? String(rem[1] * 4) : null;
}

function toUtilities(property, value) {
  const keyword = KEYWORDS[`${property}: ${value}`];
  if (keyword) return [keyword];

  const token = /^var\(--([\w-]+)\)$/u.exec(value)?.[1];
  if (token && COLORS[property]) return [`${COLORS[property]}-${token}`];
  if (token && property === 'font-size') return [`text-(length:--${token})`];
  if (token && property === 'line-height') return [`leading-(--${token})`];

  if (LENGTHS[property]) {
    const length = lengthValue(value);
    if (length !== null) return [`${LENGTHS[property]}-${length}`];
    const [row, column] = value.split(' ').map(lengthValue);
    if (property === 'gap' && row && column) return [`gap-x-${column}`, `gap-y-${row}`];
  }
  const border = /^1px solid var\(--([\w-]+)\)$/u.exec(value);
  if (property === 'border-top' && border) return ['border-t', `border-${border[1]}`];
  if (property === 'grid-template-columns') return [`grid-cols-[${arbitrary(value)}]`];

  return [`[${property}:${arbitrary(value)}]`];
}

/** Class name → Tailwind classes, for every rule of the stylesheet. */
function readStylesheet(css) {
  const classes = new Map();
  let container = '';

  for (const [, opening, closing] of css.replace(/\/\*[\s\S]*?\*\//gu, '').matchAll(/([^{}]+\{(?:[^{}]*\})?)|(\})/gu)) {
    if (closing) {
      container = '';
      continue;
    }
    const [head, body] = opening.split('{').map(part => part.trim());
    if (head.startsWith('@')) {
      const width = /^@container \(max-width: ([\d.]+rem)\)$/u.exec(head);
      if (!width) throw new Error(`cannot convert "${head}" to Tailwind`);
      container = `@max-[${width[1]}]:`;
      continue;
    }
    const selector = /^(\[dir='rtl'\] )?\.(\w+)(?:\[data-([\w-]+)='([\w-]+)'\])?$/u.exec(head);
    if (!selector) throw new Error(`cannot convert "${head}" to Tailwind`);
    const [, rtl, name, attribute, attributeValue] = selector;
    const variants = container + (rtl ? 'rtl:' : '') + (attribute ? `data-[${attribute}=${attributeValue}]:` : '');

    const utilities = body
      .replace('}', '')
      .split(';')
      .map(declaration => declaration.trim().replace(/\s+/gu, ' '))
      .filter(Boolean)
      .flatMap(declaration => {
        const colon = declaration.indexOf(':');
        return toUtilities(declaration.slice(0, colon), declaration.slice(colon + 1).trim());
      });
    classes.set(name, [...(classes.get(name) ?? []), ...utilities.map(utility => variants + utility)]);
  }
  return classes;
}

/**
 * @param {readonly { name: string, code: string }[]} files the files of one example, its stylesheet included
 * @returns {{ name: string, code: string }[]} the files without the stylesheet
 */
export function toTailwind(files) {
  const classes = new Map(files.filter(file => file.name.endsWith('.module.css')).flatMap(file => [...readStylesheet(file.code)]));

  return files
    .filter(file => !file.name.endsWith('.css'))
    .map(({ name, code }) => ({
      name,
      code: code.replace(/^import styles from .+\n/mu, '').replace(/className=\{styles\.(\w+)\}/gu, (_, className) => {
        const utilities = classes.get(className);
        if (!utilities) throw new Error(`${name}: .${className} is not in the stylesheet`);
        return `className="${utilities.join(' ')}"`;
      }),
    }));
}
