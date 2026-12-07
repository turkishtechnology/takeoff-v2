#!/usr/bin/env node
// Decide whether a Dependabot PR needs a changeset.
//
// A Dependabot PR only touches manifests and the lockfile. It ships to npm only
// when it changes what a published package installs for its consumers:
// `dependencies`, `peerDependencies` or `optionalDependencies` of a workspace
// package that is not `private`. devDependency, root, `apps/*` and `infra`
// bumps never reach a consumer, so they need no changeset.
//
// Usage: node tools/check-dependabot-release-impact.mjs <base-ref>
// Prints `needs-changeset=true|false` (appended to $GITHUB_OUTPUT when set) and
// lists the runtime changes it found.

import { execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, readFileSync } from 'node:fs';

const base = process.argv[2];
if (!base) {
  console.error('usage: check-dependabot-release-impact.mjs <base-ref>');
  process.exit(2);
}

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' });

const RUNTIME_FIELDS = ['dependencies', 'peerDependencies', 'optionalDependencies'];
const changed = git('diff', '--name-only', `${base}...HEAD`).split('\n').filter(Boolean);

const reasons = [];

for (const file of changed) {
  if (file === 'pnpm-lock.yaml' || file.startsWith('.changeset/')) continue;
  if (!file.endsWith('package.json')) {
    // Anything beyond manifests means a person pushed code to the bot branch:
    // treat it like any other PR.
    reasons.push(`${file}: not a manifest`);
    continue;
  }
  if (!existsSync(file)) continue;
  const head = JSON.parse(readFileSync(file, 'utf8'));
  if (head.private) continue;
  let before = {};
  try {
    before = JSON.parse(git('show', `${base}:${file}`));
  } catch {
    // New manifest: a new published package always needs a changeset.
  }
  for (const field of RUNTIME_FIELDS) {
    const a = before[field] ?? {};
    const b = head[field] ?? {};
    for (const dep of new Set([...Object.keys(a), ...Object.keys(b)])) {
      if (a[dep] !== b[dep]) {
        reasons.push(`${head.name} ${field}.${dep}: ${a[dep] ?? '-'} -> ${b[dep] ?? '-'}`);
      }
    }
  }
}

const needs = reasons.length > 0;
if (needs) {
  console.log('Runtime changes in published packages (a changeset is required):');
  for (const r of reasons) console.log(`  - ${r}`);
} else {
  console.log('Only devDependencies or private packages changed: no changeset needed.');
}
if (process.env.GITHUB_OUTPUT) {
  appendFileSync(process.env.GITHUB_OUTPUT, `needs-changeset=${needs}\n`);
}
console.log(`needs-changeset=${needs}`);
