// Regression tests for specific step generators.
// Run with: npm test (from the frontend folder)
import { registry } from '../src/algorithms/registry.js';

const failures = [];
const check = (label, ok, detail = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${ok || !detail ? '' : `\n      ${detail}`}`);
  if (!ok) failures.push(label);
};
const run = (key, raw) => {
  const entry = registry[key];
  return entry.generateSteps(entry.parseInput({ input: '', target: '', graph: '', start: '', ...raw }));
};

// Maximum Product Subarray: step text uses the max/min from before the step.
{
  // [2, 3, -2, 4]: at -2 the previous max is 6 and previous min is 3.
  const steps = run('maxproductsubarray', { input: '2, 3, -2, 4' });
  const atNeg = steps.find((s) => s.currentIndex === 2 && s.candidates);
  const expected = 'At -2: max(-2, -2×6, -2×3)';
  check('Max Product Subarray shows previous max/min in step text',
    atNeg?.description.startsWith(expected), `got "${atNeg?.description}", expected it to start with "${expected}"`);
}

// Dijkstra: a weight of 0 is a real weight; only a missing weight defaults to 1.
{
  const steps = run('dijkstra', { graph: '0-1:0, 1-2:4, 0-2:5, 2-3', start: '0' });
  const { distances } = steps[steps.length - 1];
  const got = JSON.stringify(distances);
  check('Dijkstra keeps 0 weights and defaults missing weights to 1',
    distances['1'] === 0 && distances['2'] === 4 && distances['3'] === 5,
    `final distances ${got}, expected {0:0, 1:0, 2:4, 3:5}`);
}

if (failures.length) {
  console.log(`\n${failures.length} generator test(s) failed`);
  process.exit(1);
}
console.log('\nGenerator tests OK');
