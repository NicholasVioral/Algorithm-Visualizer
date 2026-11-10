// Checks that every algorithm name the Code Analyzer or the Blind 75 list can
// produce points to an entry in the algorithm registry, and that every
// registry entry is complete and its example input produces steps.
// Run with: npm test (from the frontend folder)
import fs from 'node:fs';
import { ALGORITHMS } from '../src/codeAnalyzer.js';
import { blind75Mapping, toVisualizerKey } from '../src/algorithmNames.js';
import { registry, inputTypes, categoryOrder } from '../src/algorithms/registry.js';

const failures = [];
const fail = (msg) => failures.push(msg);

// Every registry entry is complete, and its example parses and produces steps.
for (const [key, entry] of Object.entries(registry)) {
  if (entry.key !== key) fail(`registry entry "${key}" has key "${entry.key}"`);
  for (const field of ['title', 'description', 'complexity', 'category', 'inputType', 'example']) {
    if (!entry[field]) fail(`registry entry "${key}" is missing ${field}`);
  }
  if (!categoryOrder.includes(entry.category)) fail(`registry entry "${key}" has unknown category "${entry.category}"`);
  const type = inputTypes[entry.inputType];
  if (!type) { fail(`registry entry "${key}" has unknown inputType "${entry.inputType}"`); continue; }
  for (const { name } of type.fields) {
    if (entry.example?.[name] === undefined) fail(`registry entry "${key}" example has no "${name}" field`);
  }
  const raw = { input: '', target: '', graph: '', start: '', ...entry.example };
  try {
    const steps = entry.generateSteps(entry.parseInput(raw));
    if (!Array.isArray(steps) || steps.length < 1) fail(`registry entry "${key}" example produced no steps`);
  } catch (err) {
    fail(`registry entry "${key}" example threw: ${err.message}`);
  }
}

// Every Code Analyzer result opens a registry entry.
for (const { key } of ALGORITHMS) {
  if (!toVisualizerKey(key)) fail(`Code Analyzer key "${key}" does not map to a registry entry`);
}

// Every available Blind 75 problem points at a registry entry.
// It also says whether that visualizer is exact or a similar-pattern stand-in.
for (const [problem, { algo, available, exact }] of Object.entries(blind75Mapping)) {
  if (available && !registry[algo]) fail(`Blind 75 "${problem}" points to unknown visualizer "${algo}"`);
  if (available && typeof exact !== 'boolean') fail(`Blind 75 "${problem}" needs exact: true or false`);
}

// Every option in the Blind 75 dropdown has a mapping entry.
const setupSource = fs.readFileSync(new URL('../src/AlgorithmVisualizer.jsx', import.meta.url), 'utf8');
const blindSelect = setupSource.slice(setupSource.indexOf('id="blind75-select"'));
const blindOptions = [...blindSelect.slice(0, blindSelect.indexOf('</select>')).matchAll(/<option value="([^"]+)"/g)].map((m) => m[1]);
if (blindOptions.length === 0) fail('could not find the Blind 75 dropdown options in AlgorithmVisualizer.jsx');
for (const value of blindOptions) {
  if (!blind75Mapping[value]) fail(`Blind 75 dropdown option "${value}" has no entry in blind75Mapping`);
}

if (failures.length) {
  console.log(failures.map((f) => `FAIL  ${f}`).join('\n'));
  console.log(`\n${failures.length} handoff problem(s)`);
  process.exit(1);
}
console.log(`Handoff OK: ${ALGORITHMS.length} analyzer keys, ${Object.keys(blind75Mapping).length} Blind 75 entries, ${Object.keys(registry).length} registry entries with working examples`);
