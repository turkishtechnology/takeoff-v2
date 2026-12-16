/**
 * Turns a block written with CSS Modules into the same block with one plain
 * stylesheet, so both can be offered from a single hand-written source.
 *
 * It supports what blocks use, `className={styles.name}`, and throws on any
 * other use of `styles`, which fails the docs build instead of publishing code
 * that does not work.
 */

const kebab = name => name.replace(/[A-Z]/gu, letter => `-${letter.toLowerCase()}`);

/**
 * @param {{ name: string, code: string }} file
 * @param {string} prefix class prefix that keeps the global names unique, e.g. the block's slug
 * @returns {{ name: string, code: string }}
 */
export function toPlainCss({ name, code }, prefix) {
  if (name.endsWith('.module.css')) {
    return { name: name.replace('.module.css', '.css'), code: code.replace(/\.([a-zA-Z][\w-]*)(?=[^{}]*\{)/gu, (_, className) => `.${prefix}-${kebab(className)}`) };
  }

  const plain = code
    .replace(/^import styles from '(.+)\.module\.css';$/mu, "import '$1.css';")
    .replace(/className=\{styles\.(\w+)\}/gu, (_, className) => `className="${prefix}-${kebab(className)}"`);

  if (/\bstyles\b/u.test(plain)) {
    throw new Error(`${name}: only className={styles.name} can be converted to plain CSS`);
  }
  return { name, code: plain };
}
