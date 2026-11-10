// Breaks the registry and Blind 75 mapping on purpose and confirms the handoff
// checks catch it, so a broken registry can't slip through `npm test`.
// Run with: npm test (from the frontend folder)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { ALGORITHMS } from '../src/codeAnalyzer.js';
import { blind75Mapping } from '../src/algorithmNames.js';
import { registry, inputTypes, categoryOrder } from '../src/algorithms/registry.js';
import { checkHandoff, readBlindOptions } from './handoff-checks.js';

const scriptsDir = path.dirname(fileURLToPath(import.meta.url));
const setupSource = fs.readFileSync(path.join(scriptsDir, '../src/AlgorithmVisualizer.jsx'), 'utf8');

let failed = 0;
const report = (label, ok, detail) => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${ok ? '' : `\n      ${detail}`}`);
  if (!ok) failed += 1;
};

// Fresh copies each time, so one sabotage can't leak into the next.
const copyInputs = () => ({
  registry: Object.fromEntries(Object.entries(registry).map(([k, v]) => [k, { ...v, example: { ...v.example } }])),
  inputTypes,
  categoryOrder,
  blind75Mapping: Object.fromEntries(Object.entries(blind75Mapping).map(([k, v]) => [k, { ...v }])),
  analyzerKeys: ALGORITHMS.map((a) => a.key),
  blindOptions: readBlindOptions(setupSource),
});

// ── In-process: each sabotage must produce a failure mentioning `expect`. ──

const baseline = checkHandoff(copyInputs());
report('unmodified registry passes the handoff checks', baseline.length === 0, baseline.join('; '));

const sabotages = [
  ['example produces no steps', (d) => { d.registry.bubble.generateSteps = () => []; }, '"bubble" example produced no steps'],
  ['generator throws', (d) => { d.registry.dijkstra.generateSteps = () => { throw new Error('boom'); }; }, '"dijkstra" example threw'],
  ['parser throws', (d) => { d.registry.lcs.parseInput = () => { throw new Error('bad parse'); }; }, '"lcs" example threw'],
  ['missing title', (d) => { delete d.registry.heap.title; }, '"heap" is missing title'],
  ['unknown inputType', (d) => { d.registry.quick.inputType = 'no-such-type'; }, 'unknown inputType "no-such-type"'],
  ['example missing a field its input type needs', (d) => { delete d.registry.binary.example.target; }, '"binary" example has no "target" field'],
  ['unknown category', (d) => { d.registry.merge.category = 'Nope'; }, 'unknown category "Nope"'],
  ['entry key mismatch', (d) => { d.registry.linear.key = 'linear-search'; }, 'has key "linear-search"'],
  ['entry removed while analyzer/Blind 75 still use it', (d) => { delete d.registry.twosum; }, 'Code Analyzer key "two-sum" does not map'],
  ['Blind 75 entry without exact flag', (d) => { delete d.blind75Mapping['house-robber'].exact; }, '"house-robber" needs exact'],
  ['Blind 75 dropdown option with no mapping', (d) => { d.blindOptions.push('not-a-problem'); }, '"not-a-problem" has no entry'],
];

for (const [label, breakIt, expect] of sabotages) {
  const inputs = copyInputs();
  breakIt(inputs);
  const failures = checkHandoff(inputs);
  report(`catches: ${label}`, failures.some((f) => f.includes(expect)),
    `expected a failure containing ${JSON.stringify(expect)}, got ${failures.length ? failures.join('; ') : 'none'}`);
}

// ── End to end: test-handoff.js must exit non-zero for a broken registry module. ──

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'handoff-guard-'));
const realRegistryUrl = pathToFileURL(path.join(scriptsDir, '../src/algorithms/registry.js')).href;
const runHandoff = (moduleFile) => spawnSync(process.execPath, [path.join(scriptsDir, 'test-handoff.js')], {
  env: { ...process.env, ...(moduleFile ? { HANDOFF_REGISTRY_MODULE: moduleFile } : {}) },
  encoding: 'utf8',
});

try {
  const control = runHandoff(null);
  report('test-handoff.js passes on the real registry', control.status === 0, control.stdout + control.stderr);

  // A registry whose Two Sum entry no longer produces steps.
  const badEntry = path.join(tmpDir, 'bad-entry.mjs');
  fs.writeFileSync(badEntry, `import * as real from ${JSON.stringify(realRegistryUrl)};
export const inputTypes = real.inputTypes;
export const categoryOrder = real.categoryOrder;
export const registry = { ...real.registry, twosum: { ...real.registry.twosum, generateSteps: () => [] } };
`);
  const broken = runHandoff(badEntry);
  report('test-handoff.js fails on a registry with a broken entry',
    broken.status !== 0 && broken.stdout.includes('"twosum" example produced no steps'),
    `exit ${broken.status}\n${broken.stdout}${broken.stderr}`);

  // A registry file that doesn't even parse (what happened during the
  // registry migration, when a comment swallowed a comma).
  const syntaxError = path.join(tmpDir, 'syntax-error.mjs');
  fs.writeFileSync(syntaxError, `export const registry = { a: { parseInput: () => [1] // comment eats the comma
  generate: x } };\n`);
  const unparsable = runHandoff(syntaxError);
  report('test-handoff.js fails on a registry module that does not parse',
    unparsable.status !== 0, `exit ${unparsable.status}\n${unparsable.stdout}${unparsable.stderr}`);
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

if (failed) {
  console.log(`\n${failed} guard test(s) failed`);
  process.exit(1);
}
console.log('\nHandoff guard OK: broken registries are caught');
