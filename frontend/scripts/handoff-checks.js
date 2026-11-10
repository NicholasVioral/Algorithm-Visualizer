// Consistency checks between the algorithm registry, the Code Analyzer and
// the Blind 75 mapping. Shared by test-handoff.js (runs them on the real
// data) and test-handoff-guard.js (runs them on deliberately broken copies).
import { toVisualizerKey } from '../src/algorithmNames.js';

// Returns a list of failure messages; empty means everything is consistent.
export function checkHandoff({ registry, inputTypes, categoryOrder, blind75Mapping, analyzerKeys, blindOptions }) {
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
  for (const key of analyzerKeys) {
    if (!toVisualizerKey(key, registry, blind75Mapping)) fail(`Code Analyzer key "${key}" does not map to a registry entry`);
  }

  // Every available Blind 75 problem points at a registry entry, and says
  // whether that visualizer is exact or a similar-pattern stand-in.
  for (const [problem, { algo, available, exact }] of Object.entries(blind75Mapping)) {
    if (available && !registry[algo]) fail(`Blind 75 "${problem}" points to unknown visualizer "${algo}"`);
    if (available && typeof exact !== 'boolean') fail(`Blind 75 "${problem}" needs exact: true or false`);
  }

  // Every option in the Blind 75 dropdown has a mapping entry.
  if (blindOptions.length === 0) fail('could not find the Blind 75 dropdown options in AlgorithmVisualizer.jsx');
  for (const value of blindOptions) {
    if (!blind75Mapping[value]) fail(`Blind 75 dropdown option "${value}" has no entry in blind75Mapping`);
  }

  return failures;
}

// Values of the Blind 75 dropdown's <option>s, read from the setup screen source.
export function readBlindOptions(setupSource) {
  const select = setupSource.slice(setupSource.indexOf('id="blind75-select"'));
  return [...select.slice(0, select.indexOf('</select>')).matchAll(/<option value="([^"]+)"/g)].map((m) => m[1]);
}
