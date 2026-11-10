// Checks that every algorithm name the Code Analyzer or the Blind 75 list can
// produce points to something the setup screen can actually open.
// Run with: npm test (from the frontend folder)
import fs from 'node:fs';
import { ALGORITHMS } from '../src/codeAnalyzer.js';
import { algorithmSummaries } from '../src/algorithmSummaries.js';
import { blind75Mapping, toVisualizerKey } from '../src/algorithmNames.js';

const setupSource = fs.readFileSync(new URL('../src/AlgorithmVisualizer.jsx', import.meta.url), 'utf8');
const generatorKeys = new Set([...setupSource.matchAll(/algorithm === '([^']+)'/g)].map((m) => m[1]));

const failures = [];
const fail = (msg) => failures.push(msg);

// Every summary has a step generator and an example input, and every step
// generator has a summary.
for (const [key, summary] of Object.entries(algorithmSummaries)) {
  if (!generatorKeys.has(key)) fail(`summary "${key}" has no step generator in the setup screen`);
  const { example } = summary;
  if (!example || typeof example !== 'object' || Object.keys(example).length === 0) {
    fail(`summary "${key}" has no example input`);
  }
}
for (const key of generatorKeys) {
  if (!algorithmSummaries[key]) fail(`step generator "${key}" has no entry in algorithmSummaries.js`);
}

// Every Code Analyzer result opens a visualizer.
for (const { key } of ALGORITHMS) {
  if (!toVisualizerKey(key)) fail(`Code Analyzer key "${key}" does not map to a visualizer`);
}

// Every available Blind 75 entry points at a real visualizer.
for (const [problem, { algo, available }] of Object.entries(blind75Mapping)) {
  if (available && !algorithmSummaries[algo]) fail(`Blind 75 "${problem}" points to unknown visualizer "${algo}"`);
}

// Every option in the Blind 75 dropdown has a mapping entry.
const blindSelect = setupSource.slice(setupSource.indexOf('id="blind75-select"'));
const blindOptions = [...blindSelect.slice(0, blindSelect.indexOf('</select>')).matchAll(/<option value="([^"]+)"/g)].map((m) => m[1]);
for (const value of blindOptions) {
  if (!blind75Mapping[value]) fail(`Blind 75 dropdown option "${value}" has no entry in blind75Mapping`);
}

if (failures.length) {
  console.log(failures.map((f) => `FAIL  ${f}`).join('\n'));
  console.log(`\n${failures.length} handoff problem(s)`);
  process.exit(1);
}
console.log(`Handoff OK: ${ALGORITHMS.length} analyzer keys, ${Object.keys(blind75Mapping).length} Blind 75 entries, ${Object.keys(algorithmSummaries).length} visualizers`);
