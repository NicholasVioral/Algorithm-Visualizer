// Checks that every algorithm name the Code Analyzer or the Blind 75 list can
// produce points to an entry in the algorithm registry, and that every
// registry entry is complete and its example input produces steps.
// Run with: npm test (from the frontend folder)
//
// HANDOFF_REGISTRY_MODULE can point at a different registry module (an
// absolute path); test-handoff-guard.js uses it to feed in broken ones.
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { ALGORITHMS } from '../src/codeAnalyzer.js';
import { blind75Mapping } from '../src/algorithmNames.js';
import { checkHandoff, readBlindOptions } from './handoff-checks.js';

const registryModule = process.env.HANDOFF_REGISTRY_MODULE
  ? pathToFileURL(process.env.HANDOFF_REGISTRY_MODULE).href
  : new URL('../src/algorithms/registry.js', import.meta.url).href;
const { registry, inputTypes, categoryOrder } = await import(registryModule);

const setupSource = fs.readFileSync(new URL('../src/AlgorithmVisualizer.jsx', import.meta.url), 'utf8');

const failures = checkHandoff({
  registry,
  inputTypes,
  categoryOrder,
  blind75Mapping,
  analyzerKeys: ALGORITHMS.map((a) => a.key),
  blindOptions: readBlindOptions(setupSource),
});

if (failures.length) {
  console.log(failures.map((f) => `FAIL  ${f}`).join('\n'));
  console.log(`\n${failures.length} handoff problem(s)`);
  process.exit(1);
}
console.log(`Handoff OK: ${ALGORITHMS.length} analyzer keys, ${Object.keys(blind75Mapping).length} Blind 75 entries, ${Object.keys(registry).length} registry entries with working examples`);
