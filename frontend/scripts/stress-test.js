// Stress test: run every algorithm in algorithm-corpus.js through the detectors.
// Run with: npm run stress   (from the frontend folder)
// Flags: --json <path>  write full results to a JSON file
//        --fails        only print misses/misidentifications
//
// Detector A (src/codeAnalyzer.js) is always run. Detector D
// (src/algorithmDetector.jsx) was merged into A and removed; it is run only if
// that file exists again, and the corpus keeps its expectations for that case.
import { readFileSync, writeFileSync, mkdtempSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { CORPUS, anonymize } from './algorithm-corpus.js';
import { detectAlgorithm as analyzerDetect } from '../src/codeAnalyzer.js';

const here = dirname(fileURLToPath(import.meta.url));

const DETECTORS = {
  A: { label: 'codeAnalyzer (Code Explainer)', run: (c) => { const r = analyzerDetect(c); return { key: r.key, conf: r.confidence }; } },
};

// algorithmDetector.jsx has no JSX or imports, but Node won't load a .jsx file,
// so copy it to a temp .mjs and import that.
const visualizerPath = join(here, '../src/algorithmDetector.jsx');
if (existsSync(visualizerPath)) {
  const tmp = join(mkdtempSync(join(tmpdir(), 'algo-')), 'algorithmDetector.mjs');
  writeFileSync(tmp, readFileSync(visualizerPath, 'utf8'));
  const { detectAlgorithm: visualizerDetect } = await import(pathToFileURL(tmp).href);
  DETECTORS.D = { label: 'algorithmDetector (Visualizer)', run: (c) => { const r = visualizerDetect(c); return { key: r.algorithmKey ?? null, conf: r.confidence }; } };
}

const args = process.argv.slice(2);
const jsonOut = args.includes('--json') ? args[args.indexOf('--json') + 1] : null;
const failsOnly = args.includes('--fails');

// Outcome for one run:
//   correct   - supported and got an accepted key
//   wrong     - supported but got a different key
//   missed    - supported but returned no match
//   reject    - unsupported and correctly returned no match
//   false-pos - unsupported but claimed some key
function grade(expect, got) {
  const ok = expect === null ? [] : [].concat(expect);
  if (ok.length === 0) return got === null ? 'reject' : 'false-pos';
  if (got === null) return 'missed';
  return ok.includes(got) ? 'correct' : 'wrong';
}

const results = [];
for (const entry of CORPUS) {
  const variants = { named: entry.code };
  if (entry.fns.length) variants.anonymous = anonymize(entry);
  for (const [variant, code] of Object.entries(variants)) {
    for (const [dk, det] of Object.entries(DETECTORS)) {
      let got, conf, error = null;
      try { ({ key: got, conf } = det.run(code)); } catch (e) { got = null; conf = 0; error = String(e); }
      results.push({
        id: entry.id, name: entry.name, category: entry.category, lang: entry.lang,
        variant, detector: dk, expect: entry[dk], got, conf, outcome: grade(entry[dk], got), error,
      });
    }
  }
}

// ---- Console report ----
const pct = (a, b) => (b ? ((100 * a) / b).toFixed(1) + '%' : '-');
for (const [dk, det] of Object.entries(DETECTORS)) {
  const rs = results.filter((r) => r.detector === dk);
  console.log('\n==== ' + det.label + ' ====');
  for (const variant of ['named', 'anonymous']) {
    const v = rs.filter((r) => r.variant === variant);
    const sup = v.filter((r) => r.expect !== null);
    const uns = v.filter((r) => r.expect === null);
    const c = (o) => v.filter((r) => r.outcome === o).length;
    console.log(
      '  ' + variant.padEnd(10) +
      ' supported: ' + c('correct') + '/' + sup.length + ' correct (' + pct(c('correct'), sup.length) + '), ' +
      c('wrong') + ' wrong, ' + c('missed') + ' missed | unsupported: ' +
      c('reject') + '/' + uns.length + ' clean rejects, ' + c('false-pos') + ' false positives'
    );
  }
  const bad = rs.filter((r) => (failsOnly ? ['wrong', 'missed', 'false-pos'] : ['wrong', 'missed']).includes(r.outcome));
  if (bad.length) {
    console.log('  Problems:');
    for (const r of bad) {
      console.log('   ' + r.outcome.toUpperCase().padEnd(9) + ' [' + r.variant + '] ' + r.name +
        '  got=' + r.got + ' expect=' + JSON.stringify(r.expect));
    }
  }
}

const totalAlgos = CORPUS.length;
console.log('\nCorpus: ' + totalAlgos + ' programs, ' + results.length + ' detector runs.');
if (jsonOut) {
  const withoutCode = CORPUS.map((entry) => Object.fromEntries(Object.entries(entry).filter(([k]) => k !== 'code')));
  writeFileSync(jsonOut, JSON.stringify({ corpus: withoutCode, results }, null, 2));
  console.log('Wrote ' + jsonOut);
}
