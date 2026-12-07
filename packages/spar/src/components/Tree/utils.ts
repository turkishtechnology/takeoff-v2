import type { CheckedState } from '../../types';
import type { TreeCheckStrategy, TreeItemRecord } from './types';

type Records = Map<string, TreeItemRecord>;

/**
 * Children of every registered item, keyed by parent value (`null` for the
 * root level), in registration order.
 */
export const buildChildrenMap = (records: Records): Map<string | null, string[]> => {
  const children = new Map<string | null, string[]>();
  records.forEach((record, value) => {
    const siblings = children.get(record.parent);
    if (siblings) siblings.push(value);
    else children.set(record.parent, [value]);
  });
  return children;
};

/** Orders values by the position of their rendered items; unrendered ones keep their order at the end. */
export const sortByDocumentOrder = (records: Records, values: string[]): string[] => {
  const nodes = new Map(values.map(value => [value, records.get(value)?.getNode() ?? null]));
  return [...values].sort((a, b) => {
    const nodeA = nodes.get(a);
    const nodeB = nodes.get(b);
    if (!nodeA || !nodeB) return Number(!nodeA) - Number(!nodeB);
    if (nodeA === nodeB) return 0;
    return nodeA.compareDocumentPosition(nodeB) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
  });
};

/** The registered ancestors of `value`, nearest first. */
export const getAncestors = (records: Records, value: string): string[] => {
  const ancestors: string[] = [];
  const seen = new Set<string>([value]);
  let parent = records.get(value)?.parent ?? null;
  while (parent !== null && records.has(parent) && !seen.has(parent)) {
    ancestors.push(parent);
    seen.add(parent);
    parent = records.get(parent)?.parent ?? null;
  }
  return ancestors;
};

/** Children that count towards a branch's checked state: enabled ones, or all when every child is disabled. */
const countedChildren = (records: Records, kids: string[]): string[] => {
  const enabled = kids.filter(kid => !records.get(kid)?.disabled);
  return enabled.length > 0 ? enabled : kids;
};

/**
 * Resolves the checkbox state of every registered item.
 *
 * With a cascading strategy a listed item checks its (enabled) subtree, and a
 * branch that is not listed itself is checked when all its (enabled) children
 * are, indeterminate when some are, and unchecked otherwise.
 */
export const resolveCheckedStates = (records: Records, checked: ReadonlySet<string>, strategy: TreeCheckStrategy): Map<string, CheckedState> => {
  const states = new Map<string, CheckedState>();
  if (strategy === 'independent') {
    records.forEach((_, value) => states.set(value, checked.has(value)));
    return states;
  }

  const children = buildChildrenMap(records);
  // Disabled items keep their own state rather than following a checked ancestor.
  const inherited = (value: string) => checked.has(value) || (!records.get(value)?.disabled && getAncestors(records, value).some(ancestor => checked.has(ancestor)));

  const resolve = (value: string, trail: Set<string>): CheckedState => {
    const known = states.get(value);
    if (known !== undefined) return known;
    let state: CheckedState;
    const kids = children.get(value);
    if (inherited(value)) {
      state = true;
    } else if (!kids || kids.length === 0 || trail.has(value)) {
      state = false;
    } else {
      const nextTrail = new Set(trail).add(value);
      const kidStates = countedChildren(records, kids).map(kid => resolve(kid, nextTrail));
      if (kidStates.every(kidState => kidState === true)) state = true;
      else if (kidStates.every(kidState => kidState === false)) state = false;
      else state = 'indeterminate';
    }
    states.set(value, state);
    return state;
  };

  records.forEach((_, value) => resolve(value, new Set()));
  return states;
};

/**
 * Toggles the checkbox of `value` and returns the new checked list as
 * `onCheckedChange` reports it for `strategy`. Values in `checked` that no
 * registered item carries (e.g. children of a branch that has not loaded) are
 * kept.
 */
export const toggleCheckedValue = (records: Records, checked: readonly string[], value: string, strategy: TreeCheckStrategy): string[] => {
  const checkedSet = new Set(checked);
  const states = resolveCheckedStates(records, checkedSet, strategy);
  const target = states.get(value) !== true;

  if (strategy === 'independent') {
    return target ? [...checked, value] : checked.filter(entry => entry !== value);
  }

  const children = buildChildrenMap(records);
  const full = new Map<string, boolean>();
  states.forEach((state, entry) => full.set(entry, state === true));

  // The item and its enabled descendants take the new state; disabled
  // descendants keep theirs.
  const visit = (entry: string, seen: Set<string>) => {
    if (seen.has(entry)) return;
    seen.add(entry);
    full.set(entry, target);
    for (const kid of children.get(entry) ?? []) {
      if (!records.get(kid)?.disabled) visit(kid, seen);
    }
  };
  visit(value, new Set());

  // Ancestors are re-derived from their children, nearest first.
  for (const ancestor of getAncestors(records, value)) {
    const kids = countedChildren(records, children.get(ancestor) ?? []);
    full.set(
      ancestor,
      kids.every(kid => full.get(kid) === true),
    );
  }

  const next: string[] = [];
  full.forEach((isChecked, entry) => {
    if (!isChecked) return;
    const isLeaf = (children.get(entry)?.length ?? 0) === 0;
    if (strategy === 'all' || isLeaf) next.push(entry);
  });
  const unregistered = checked.filter(entry => !records.has(entry));
  return [...sortByDocumentOrder(records, next), ...unregistered];
};
