// Accuracy benchmark for the algorithm detector.
// Run with: npm run benchmark (from the frontend folder). Add --verbose to list
// every miss with its runner-up scores.
//
// Two sets are scored separately:
//   corpus  - cases the detector's signals were tuned on (detector-corpus.js)
//   holdout - cases written afterwards and never tuned on (detector-holdout.js);
//             this is the honest estimate of accuracy on unseen code
// Exits non-zero if corpus accuracy drops below MIN_ACCURACY, so a change that
// makes detection worse fails `npm test`.
import { detectAlgorithm } from '../src/codeAnalyzer.js';
import { corpus } from './detector-corpus.js';
import { holdout } from './detector-holdout.js';

const MIN_ACCURACY = 0.95;
const verbose = process.argv.includes('--verbose');
const pct = (ok, total) => `${((100 * ok) / total).toFixed(1)}%`.padStart(6);

function run(label, cases) {
  const byVariant = {};
  const byLang = {};
  const misses = [];
  const tally = (bucket, name, ok) => {
    bucket[name] ??= { ok: 0, total: 0 };
    bucket[name].total += 1;
    if (ok) bucket[name].ok += 1;
  };

  for (const c of cases) {
    const r = detectAlgorithm(c.code);
    const ok = r.key === c.expect;
    tally(byVariant, c.variant, ok);
    tally(byLang, c.lang, ok);
    if (!ok) misses.push({ c, r });
  }

  const correct = cases.length - misses.length;
  console.log(`${label}: ${correct}/${cases.length} = ${pct(correct, cases.length)}`);
  const fmt = (bucket) => Object.entries(bucket).map(([k, v]) => `${k} ${pct(v.ok, v.total).trim()}`).join(', ');
  console.log(`  by variant:  ${fmt(byVariant)}`);
  console.log(`  by language: ${fmt(byLang)}`);
  for (const { c, r } of misses) {
    console.log(`  MISS [${c.variant}/${c.lang}] expected ${c.expect ?? 'none'}, got ${r.key ?? 'none'}`);
    if (verbose) {
      const alts = r.alternatives.map((a) => `${a.key}:${a.score}`).join(', ') || '-';
      console.log(`       confidence ${r.confidence}%, alternatives [${alts}]`);
      console.log(c.code.split('\n').slice(0, 3).map((l) => `         ${l}`).join('\n'));
    }
  }
  console.log('');
  return correct / cases.length;
}

const tuned = run('Tuning corpus', corpus);
run('Held-out set ', holdout);

if (tuned < MIN_ACCURACY) {
  console.log(`FAIL: tuning-corpus accuracy below the ${MIN_ACCURACY * 100}% floor`);
  process.exit(1);
}
