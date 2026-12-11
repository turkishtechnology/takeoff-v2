#!/usr/bin/env node

/* eslint-disable no-console */

/**
 * `pnpm verify` — run locally what CI runs, so a PR is green before it is
 * pushed. The steps mirror the jobs in `.github/workflows/ci.yml`:
 *
 *   lint       dedupe, eslint, spar-pick, skills, gen:check, docs API tables,
 *              docs translations, icons changelog
 *   typecheck  turbo check-types
 *   test       react-spar (coverage), spar, tokens, infra
 *   build      turbo build (packages + docs site)
 *   visual     (--full) screenshot tests, Linux only
 *   next-smoke Next.js App Router build of apps/next-smoke
 *
 * Usage:
 *   pnpm verify                 all steps above, keeps going after a failure
 *   pnpm verify --full          also: browser + visual tests (Chromium), bundle size
 *   pnpm verify --bail          stop at the first failure
 *   pnpm verify --only lint,test
 *   pnpm verify --skip build
 *   pnpm verify --list          print the steps and exit
 *
 * Not run locally: the markdown link check (`links` job, needs lychee and the
 * network). Run `lychee` yourself if you touched many links.
 *
 * Drift guard: every single-line `run: pnpm ...` in ci.yml must appear in a
 * step below, so a command added to CI cannot be forgotten here. The guard runs
 * first (`pnpm verify --check-ci` runs only it).
 */

import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');

const BUILD_SPAR = 'pnpm turbo build --filter=@turkish-technology/spar';
const BUILD_SPAR_TOKENS = 'pnpm turbo build --filter=@turkish-technology/spar --filter=@takeoff-design/tokens';
const REACT_SPAR = '@takeoff-ui/react-spar';

/** Each step: group (a ci.yml job), name, and either `cmd` or `run()`. */
const steps = [
  { group: 'lint', name: 'Build spar (docs API tables read its dist)', cmd: BUILD_SPAR },
  { group: 'lint', name: 'Lockfile deduped', cmd: 'pnpm dedupe --check' },
  { group: 'lint', name: 'ESLint', cmd: 'pnpm turbo lint' },
  { group: 'lint', name: 'Spar Pick<> discipline', cmd: `pnpm --filter ${REACT_SPAR} lint:spar-pick` },
  { group: 'lint', name: 'Skill coverage', cmd: 'pnpm lint:skills' },
  { group: 'lint', name: 'Skills document every prop', cmd: 'pnpm lint:skill-props' },
  { group: 'lint', name: 'Generated files in sync', cmd: 'pnpm gen:check' },
  { group: 'lint', name: 'Docs API tables in sync', cmd: 'pnpm --filter docs gen:api:check' },
  { group: 'lint', name: 'Docs translations', cmd: 'pnpm --filter docs i18n:status --strict' },
  { group: 'lint', name: 'Icons changelog', cmd: 'pnpm --filter docs gen:icons-changelog:check' },
  { group: 'typecheck', name: 'Type check', cmd: 'pnpm turbo check-types' },
  { group: 'test', name: 'react-spar (coverage thresholds)', cmd: `pnpm --filter ${REACT_SPAR} test:coverage` },
  { group: 'test', name: 'spar', cmd: 'pnpm --filter @turkish-technology/spar test' },
  { group: 'test', name: 'tokens', cmd: 'pnpm --filter @takeoff-design/tokens test' },
  { group: 'test', name: 'infra', cmd: 'pnpm --filter infra test' },
  { group: 'build', name: 'Build (packages + docs site)', cmd: 'pnpm turbo build' },
  {
    group: 'next-smoke',
    name: 'Next.js App Router smoke test (builds react-spar first)',
    cmd: 'pnpm --filter next-smoke smoke',
    pre: `pnpm turbo build --filter=${REACT_SPAR}`,
  },
  {
    group: 'browser',
    full: true,
    name: 'Browser tests (needs: pnpm --filter @takeoff-ui/react-spar exec playwright install chromium)',
    cmd: `pnpm --filter ${REACT_SPAR} test:browser`,
  },
  { group: 'visual', full: true, name: 'Build spar and tokens (the stories read their dist)', cmd: BUILD_SPAR_TOKENS },
  {
    group: 'visual',
    full: true,
    name: 'Visual regression (Linux baselines; elsewhere it reports missing baselines, so rely on CI)',
    cmd: `pnpm --filter ${REACT_SPAR} test:visual`,
  },
  {
    group: 'size',
    full: true,
    name: 'Bundle size limits',
    // Mirrors the `size` job: measure each package, then enforce the limits.
    run: () => {
      const build = sh('pnpm turbo build --filter=@turkish-technology/spar --filter=@takeoff-ui/react-spar');
      if (build !== 0) return build;
      const dir = mkdtempSync(join(tmpdir(), 'size-'));
      const files = [];
      for (const p of ['spar', 'react-spar']) {
        const out = join(dir, `${p}.json`);
        // size-limit exits 1 over the limit but still prints JSON; the limit is enforced below.
        sh(`pnpm exec size-limit --json > "${out}"`, join(repoRoot, 'packages', p));
        files.push(out);
      }
      return sh(`node tools/size-report.mjs --check ${files.map(f => `"${f}"`).join(' ')}`);
    },
  },
];

function sh(command, cwd = repoRoot) {
  return spawnSync(command, { cwd, shell: true, stdio: 'inherit' }).status ?? 1;
}

/** Commands from ci.yml that no step above runs. */
function ciDrift() {
  const ci = readFileSync(join(repoRoot, '.github/workflows/ci.yml'), 'utf8');
  const inCi = [...ci.matchAll(/^\s*run: (pnpm .+)$/gm)]
    .map(m => m[1].trim())
    // Playwright plumbing for the browser job, not a check.
    .filter(c => !c.includes('playwright'))
    // The `size` job's build is covered by the size step's own build.
    .filter(c => !c.includes('--filter=@takeoff-ui/react-spar'));
  const known = new Set(steps.map(s => s.cmd).filter(Boolean));
  return [...new Set(inCi)].filter(c => !known.has(c));
}

const argv = process.argv.slice(2);
const flag = n => argv.includes(n);
const list = n => {
  const i = argv.indexOf(n);
  return i === -1 ? null : (argv[i + 1] ?? '').split(',').filter(Boolean);
};

const drift = ciDrift();
if (drift.length) {
  console.error('\n✖ ci.yml runs commands that tools/verify.mjs does not:');
  for (const c of drift) console.error(`    ${c}`);
  console.error('  Add them to `steps` in tools/verify.mjs so `pnpm verify` stays equal to CI.\n');
  process.exit(1);
}
if (flag('--check-ci')) {
  console.log('✔ tools/verify.mjs covers every pnpm command in ci.yml');
  process.exit(0);
}

const only = list('--only');
const skip = list('--skip') ?? [];
const full = flag('--full');
const selected = steps.filter(s => (only ? only.includes(s.group) : full || !s.full) && !skip.includes(s.group));

if (flag('--list')) {
  for (const s of steps) console.log(`${s.group.padEnd(10)} ${s.full ? '(--full) ' : ''}${s.name}`);
  process.exit(0);
}

const results = [];
for (const s of selected) {
  console.log(`\n▶ [${s.group}] ${s.name}${s.cmd ? `\n  $ ${s.cmd}` : ''}`);
  const t0 = Date.now();
  const code = s.run ? s.run() : (s.pre && sh(s.pre)) || sh(s.cmd);
  results.push({ ...s, code, secs: Math.round((Date.now() - t0) / 1000) });
  if (code !== 0 && flag('--bail')) break;
}

console.log('\n── verify summary ──');
for (const r of results) console.log(`${r.code === 0 ? '✔' : '✖'} [${r.group}] ${r.name} (${r.secs}s)`);
const failed = results.filter(r => r.code !== 0);
if (failed.length) {
  console.error(`\n✖ ${failed.length} of ${results.length} steps failed. Fix them before opening the PR.`);
  process.exit(1);
}
console.log(`\n✔ all ${results.length} steps passed — CI should be green (links job not run locally).`);
