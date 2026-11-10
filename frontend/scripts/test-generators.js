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

if (failures.length) {
  console.log(`\n${failures.length} generator test(s) failed`);
  process.exit(1);
}
console.log('\nGenerator tests OK');
