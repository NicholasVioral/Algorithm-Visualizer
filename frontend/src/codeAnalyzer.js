// Weighted, data-driven algorithm detection.
//
// The code is first split into four views (see `prepare`):
//   names    - the functions and classes the code declares, lower-cased with
//              separators removed ("merge_sort", "mergeSort" -> "mergesort")
//   comments - comment and docstring text, also squashed to lower case
//   body     - the code with comments removed and syntax normalized across
//              languages (&& -> and, t->left -> t.left, null/nil/nullptr -> None, Math.max -> max ...)
//   inlined  - the body with variables assigned once written in place
//              (`r = go(t.right); t.left = r` -> `t.left = go(t.right)`)
//
// Each algorithm then scores:
//   NAME_WEIGHT     if `names` matches a declared function/class name
//   COMMENT_WEIGHT  if `names` matches only inside a comment (weak, since
//                   comments often mention other algorithms)
//   + every structural `signal` that matches the body or the inlined body
//   - every `anti` signal that matches either
// A signal is [weight, RegExp] (tested on the body) or [weight, (ctx) => bool].
// The highest score wins, if it reaches MIN_SCORE.
//
// Structural signals are written to work without naming conventions and in
// Python, JavaScript, Java and C++. Check accuracy with `npm run benchmark`.
//
// Every `key` matches an <option value> in the frontend AlgorithmVisualizer so the
// "Visualize This Algorithm" button always lands on a real visualizer.

const NAME_WEIGHT = 10;
const COMMENT_WEIGHT = 4;
const MIN_SCORE = 5;

// ---------- Preprocessing ----------

// Split source into code and comment text. Strings are kept in the code, since
// literals like '1' or '(' are useful signals.
function splitComments(code, isPy) {
  let body = '';
  let comments = '';
  let i = 0;
  const n = code.length;
  while (i < n) {
    const c = code[i];
    const two = code.slice(i, i + 2);
    const three = code.slice(i, i + 3);
    if (isPy && (three === '"""' || three === "'''")) {
      // Python triple-quoted strings are almost always docstrings.
      const end = code.indexOf(three, i + 3);
      const stop = end === -1 ? n : end + 3;
      comments += ` ${code.slice(i + 3, end === -1 ? n : end)} `;
      body += '\n'.repeat((code.slice(i, stop).match(/\n/g) || []).length);
      i = stop;
    } else if ((isPy && c === '#') || (!isPy && two === '//') || (!isPy && c === '#' && /^#\s*(include|define|pragma)/.test(code.slice(i)) === false && (i === 0 || code[i - 1] === '\n'))) {
      const end = code.indexOf('\n', i);
      const stop = end === -1 ? n : end;
      comments += ` ${code.slice(i, stop)} `;
      i = stop;
    } else if (!isPy && two === '/*') {
      const end = code.indexOf('*/', i + 2);
      const stop = end === -1 ? n : end + 2;
      comments += ` ${code.slice(i + 2, end === -1 ? n : end)} `;
      body += '\n'.repeat((code.slice(i, stop).match(/\n/g) || []).length);
      i = stop;
    } else if (c === '"' || c === "'" || c === '`') {
      let j = i + 1;
      while (j < n && code[j] !== c && !(code[j] === '\n' && c !== '`')) j += code[j] === '\\' ? 2 : 1;
      body += code.slice(i, j + 1);
      i = j + 1;
    } else {
      body += c;
      i += 1;
    }
  }
  return { body, comments };
}

function looksLikePython(code) {
  const colonLines = (code.match(/:[^\S\n]*$/gm) || []).length;
  const braceLines = (code.match(/[{;][^\S\n]*$/gm) || []).length;
  return /^\s*def\s+\w+\s*\(/m.test(code) || colonLines > braceLines;
}

function normalize(body) {
  return body
    .replace(/^\s*#\s*(include|define|pragma).*$/gm, '')
    .replace(/&&/g, ' and ')
    .replace(/\|\|/g, ' or ')
    .replace(/===/g, '==')
    .replace(/!==/g, '!=')
    .replace(/\b(null|nullptr|nil|NULL|undefined)\b/g, 'None')
    .replace(/\bTrue\b/g, 'true')
    .replace(/\bFalse\b/g, 'false')
    .replace(/\bstd::/g, '')
    .replace(/([\w)\]])->(?=[A-Za-z_])/g, '$1.') // C++ t->left -> t.left (spaced Java lambdas untouched)
    .replace(/\b(?:Math|math)\.(max|min|abs|floor|ceil)\s*\(/g, '$1(')
    .replace(/\bInteger\.MAX_VALUE\b|\bINT_MAX\b|\bNumber\.MAX_SAFE_INTEGER\b|\bInfinity\b|float\(\s*['"]inf['"]\s*\)|math\.inf/g, 'INF');
}

const NOT_FUNCTION_NAMES = new Set(['if', 'for', 'while', 'switch', 'catch', 'return', 'new', 'else', 'sizeof', 'elif']);

function declaredNames(body) {
  const found = [];
  const patterns = [
    /\bdef\s+(\w+)/g,
    /\bclass\s+(\w+)/g,
    /\bfunction\s*\*?\s*(\w+)/g,
    /\b(?:const|let|var)\s+(\w+)\s*=\s*(?:async\s*)?(?:function\b|\([^)]*\)\s*=>|\w+\s*=>)/g,
    // Java / C++ / C# method: return type, name, params, opening brace.
    /^[^\S\n]*(?:[\w<>[\],:*&]+[^\S\n]+)+[*&]?(\w+)[^\S\n]*\([^)\n]*\)[^\S\n]*(?:const[^\S\n]*)?(?:throws[^{\n]*)?\{/gm,
  ];
  for (const re of patterns) {
    for (const m of body.matchAll(re)) if (!NOT_FUNCTION_NAMES.has(m[1])) found.push(m[1]);
  }
  return [...new Set(found)];
}

const squash = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

// Splits "f(a, b), g(c)" on its top-level commas.
function splitTopLevel(expr) {
  const parts = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < expr.length; i++) {
    const ch = expr[i];
    if ('([{'.includes(ch)) depth += 1;
    else if (')]}'.includes(ch)) depth -= 1;
    else if (ch === ',' && depth === 0) {
      parts.push(expr.slice(start, i).trim());
      start = i + 1;
    }
  }
  parts.push(expr.slice(start).trim());
  return parts;
}

// Same declaration prefixes the method pattern above accepts, kept short:
// let/const/var/auto, primitive types, and capitalized types (TreeNode, List<int>).
const ASSIGN_LINE =
  /^\s*(?:(?:let|const|var|final|auto|int|long|double|float|bool|boolean|char|string|[A-Z]\w*(?:<[^=\n]*>)?)\s*\*?\s+)?(\w+(?:\s*,\s*\w+)*)\s*=(?!=)\s*(.+?)\s*;?\s*$/;

// Real code often saves a value before using it (`r = go(t.right); t.left = r`)
// where the textbook form writes it in place (`t.left = go(t.right)`). This
// returns the body with every variable that is assigned exactly once replaced
// by its value, so rules written for the in-place form match both.
function inlineSingleAssignments(body) {
  const assignedOnce = (name) => {
    const n = `(?<![.\\w])${name}`;
    const writes = (body.match(new RegExp(`${n}\\s*[-+*/%]?=(?!=)`, 'g')) || []).length
      + (body.match(new RegExp(`${n}\\s*,[\\w\\s,]*=(?!=)|,\\s*${name}\\s*=(?!=)`, 'g')) || []).length;
    const steps = new RegExp(`${n}\\s*(\\+\\+|--)|(\\+\\+|--)\\s*${name}\\b|\\bfor\\b[^\\n]*\\b${name}\\b\\s+(in|of)\\b`).test(body);
    return writes === 1 && !steps;
  };
  const values = new Map();
  const substitute = (text) => {
    let out = text;
    for (const [name, value] of values) {
      out = out.replace(new RegExp(`(?<![.\\w])${name}\\b(?!\\s*(?:[-+*/%]?=(?!=)|\\())`, 'g'), value);
    }
    return out;
  };
  return body.split('\n').map((line) => {
    const m = ASSIGN_LINE.exec(line);
    if (!m) return substitute(line);
    const names = m[1].split(/\s*,\s*/);
    const exprs = names.length === 1 ? [m[2]] : splitTopLevel(m[2]);
    const value = substitute(m[2]);
    names.forEach((name, i) => {
      const expr = names.length === 1 ? value : substitute(exprs[i] ?? '');
      const usable = expr && exprs.length === names.length && expr.length <= 100
        && !/[{]\s*$|=>|\bfunction\b|\blambda\b/.test(expr)
        && !new RegExp(`\\b${name}\\b`).test(expr)
        && assignedOnce(name);
      if (usable) values.set(name, expr);
    });
    // Keep the assignment itself, with earlier values substituted on its right side.
    const at = line.lastIndexOf(m[2]);
    return line.slice(0, at) + value + line.slice(at + m[2].length);
  }).join('\n');
}

export function prepare(code) {
  const isPy = looksLikePython(code);
  const { body: raw, comments } = splitComments(code, isPy);
  const body = normalize(raw);
  const declared = declaredNames(body);
  // How often each declared function is called (its declaration excluded).
  const calls = {};
  for (const name of declared) {
    const uses = (body.match(new RegExp(`\\b${name}\\s*\\(`, 'g')) || []).length;
    const declHasParen = new RegExp(`(def|function|\\w[\\w<>\\[\\]*&]*)\\s+${name}\\s*\\(`).test(body);
    calls[name] = Math.max(0, uses - (declHasParen ? 1 : 0));
  }
  return {
    isPy,
    body,
    inlined: inlineSingleAssignments(body),
    names: declared.map(squash),
    comments: squash(comments),
    calls,
    recursive: Object.values(calls).some((c) => c > 0),
  };
}

// ---------- Reusable structural tests ----------

// Every `max(A, B + C)` / `max(B + C, A)` call, with its three parts.
function maxOfSum(body) {
  const out = [];
  const part = '([^,()]+?)';
  for (const m of body.matchAll(new RegExp(`\\bmax\\s*\\(\\s*${part}\\s*,\\s*${part}\\s*\\+\\s*${part}\\s*\\)`, 'g'))) {
    out.push({ a: m[1].trim(), b: m[2].trim(), c: m[3].trim() });
  }
  for (const m of body.matchAll(new RegExp(`\\bmax\\s*\\(\\s*${part}\\s*\\+\\s*${part}\\s*,\\s*${part}\\s*\\)`, 'g'))) {
    out.push({ a: m[3].trim(), b: m[1].trim(), c: m[2].trim() });
  }
  return out;
}
// Kadane: best = max(x, run + x)
// Variable names holding a tree node's left and right recursive results,
// from `a = f(t.left); b = f(t.right)` or `a, b = f(t.left), f(t.right)`.
const childDepths = (body) => {
  const pair = /(\w+)\s*,\s*(\w+)\s*=\s*\w+\(\s*\w+\.left\s*\)\s*,\s*\w+\(\s*\w+\.right\s*\)/.exec(body);
  if (pair) return [pair[1], pair[2]];
  const l = /(\w+)\s*=\s*\w+\(\s*\w+\.left\s*\)/.exec(body);
  const r = /(\w+)\s*=\s*\w+\(\s*\w+\.right\s*\)/.exec(body);
  return l && r && l[1] !== r[1] ? [l[1], r[1]] : [];
};
const kadaneStep = (ctx) => maxOfSum(ctx.body).some(({ a, c }) => a === c);
// House Robber: max(skip, prev + value), where value is not the loop index's
// element added to the index (that is Jump Game) and not a constant (LIS).
// Not robber steps: a 2-D table (`dp[i][w]`, knapsack), an inner-loop offset
// (`best[len - cut]`, rod cutting), or a sum with the loop index itself
// (`max(reach, i + n)`, jump game).
const indexLoopVars = (body) => new Set([
  ...[...body.matchAll(/\bfor\s+(\w+)(?:\s*,\s*\w+)?\s+in\s+(?:range|enumerate)\(/g)].map((m) => m[1]),
  ...[...body.matchAll(/\bfor\s*\(\s*(?:\w+\s+)?(\w+)\s*=/g)].map((m) => m[1]),
]);
const robberStep = (ctx) => {
  const loopVars = indexLoopVars(ctx.body);
  return maxOfSum(ctx.body).some(({ a, b, c }) => a !== c && a !== b && !/^\d+$/.test(c) && !c.includes(`[${b}]`)
    && !/\.(left|right)/.test(a + b + c)
    && !/\]\s*\[/.test(a + b + c)
    && !/\[[^\]]*-\s*[A-Za-z_]/.test(b + c)
    && !loopVars.has(b) && !loopVars.has(c));
};

// House Robber kept as two running totals: `skip = max(skip, take)` while the new
// `take` is the old `skip` plus this house (often through a temp, which the
// inlined body writes in place), or as one tuple: `take, skip = skip + x, max(take, skip)`.
const takeSkipStep = (ctx) => {
  if (/(\w+)\s*,\s*(\w+)\s*=\s*\2\s*\+\s*[\w[\]]+\s*,\s*max\(\s*(?:\1\s*,\s*\2|\2\s*,\s*\1)\s*\)/.test(ctx.body)) return true;
  for (const [, lhs, x, y] of ctx.body.matchAll(/(?<![.\w])(\w+)\s*=\s*max\(\s*(\w+)\s*,\s*(\w+)\s*\)/g)) {
    if ((lhs !== x && lhs !== y) || x === y) continue;
    const other = lhs === x ? y : x;
    const addsHouse = new RegExp(`(?<![.\\w])${other}\\s*=\\s*(?:${lhs}\\s*\\+\\s*[\\w[\\]]+|[\\w[\\]]+\\s*\\+\\s*${lhs})\\s*;?\\s*$`, 'm');
    if (addsHouse.test(ctx.body)) return true;
  }
  return false;
};

// A[i][j] style cell reference with i-1 / j-1 offsets.
const IDX = '\\s*(\\w+)\\s*';
const cell = (row, col) => `\\w+\\[${row}\\]\\[${col}\\]`;

// Iterating over a node's neighbours: `for v in g[u]`, `for (const v of g[u])`, `: g.get(u)`.
const ADJ = /\b(in|of)\s+\w+\[\s*\w+\s*\]|:\s*\w+\.get\(\s*\w+\s*\)|\.neighbors\b|\badj\b/;

// Any heap or priority queue.
const DIJKSTRA_HEAP = /heapq|PriorityQueue|priority_queue|min_?heap/i;

// Recurse on both halves of a range split at m: f(.., lo, m) ... f(.., m + 1, hi).
const SPLIT_RECURSION = /(\w+)\([^)\n]*\b(\w+)\s*\)[\s\S]{0,60}\b\1\([^)\n]*\b\2\s*\+\s*1\s*,/;

// ---------- Algorithms ----------

export const ALGORITHMS = [
  // ---------- Sorting ----------
  {
    key: 'bubble',
    name: 'Bubble Sort',
    explanation:
      'This appears to be **Bubble Sort** - it repeatedly compares adjacent elements and swaps them if they are in the wrong order, "bubbling" the largest value to the end each pass. Time complexity: O(n²).',
    names: /bubblesort/,
    signals: [
      [7, /\w+\[\s*(\w+)\s*\]\s*[><]=?\s*\w+\[\s*\1\s*\+\s*1\s*\]/],
      [4, /\bswap(ped)?\b|\bchanged\b|\bsorted\s*=\s*false/i],
      [3, /\w+\s*-\s*\w+\s*-\s*1/],
    ],
    anti: [[8, /\bpivot\b|\bpartition\b/i], [6, /\.next\b|\.left\b/]],
  },
  {
    key: 'insertion',
    name: 'Insertion Sort',
    explanation:
      'This looks like **Insertion Sort** - it builds a sorted portion one element at a time by shifting larger elements right and inserting each key into place. Time complexity: O(n²).',
    names: /insertionsort/,
    signals: [
      [7, /while\s*\(?\s*(\w+)\s*>=?\s*0\s*and\s*\w+\[\s*\1\s*\]\s*>/],
      [6, /\w+\[\s*(\w+)\s*\+\s*1\s*\]\s*=\s*\w+\[\s*\1\s*\]/],
      [2, /\bkey\b/],
    ],
  },
  {
    key: 'selection',
    name: 'Selection Sort',
    explanation:
      'This appears to be **Selection Sort** - each pass finds the minimum of the unsorted region and swaps it into the next sorted position. Time complexity: O(n²).',
    names: /selectionsort/,
    signals: [
      [5, /min_?(idx|index|pos|i)\b/i],
      [7, /if\s*\(?\s*\w+\[\s*(\w+)\s*\]\s*<\s*\w+\[\s*(\w+)\s*\]\s*\)?\s*:?\s*\2\s*=\s*\1\b/],
    ],
  },
  {
    key: 'merge',
    name: 'Merge Sort',
    explanation:
      'This looks like **Merge Sort** - a divide-and-conquer sort that recursively splits the array in half and merges the sorted halves. Time complexity: O(n log n).',
    names: /mergesort/,
    signals: [
      [5, (ctx) => ctx.recursive && /\[\s*:\s*\w+\s*\]|\[\s*\w+\s*:\s*\]|slice\(\s*0\s*,\s*\w+\s*\)|copyOfRange/.test(ctx.body)],
      [5, /while\s*\(?\s*\w+\s*<\s*(len\(\s*\w+\s*\)|\w+\.(length|size\(\)))\s*and\s*\w+\s*<\s*(len\(|\w+\.(length|size))/],
      [3, /\w+\s*=\s*(len\(\s*\w+\s*\)|\w+\.length)\s*(\/\/|\/|>>)\s*[12]\b|\(\s*\w+\.length\s*\/\s*2\s*\)/],
      [2, (ctx) => ctx.recursive],
      [6, SPLIT_RECURSION],
    ],
    anti: [[8, /\binterval|overlap|\.next\b|\[\s*0\s*\]\s*-\s*\w+\[\s*0\s*\]/i]],
  },
  {
    key: 'quick',
    name: 'Quick Sort',
    explanation:
      'This appears to be **Quick Sort** - a divide-and-conquer sort that partitions elements around a pivot, then recurses on each side. Time complexity: O(n log n) average.',
    names: /quicksort/,
    signals: [
      [7, /\bpivot\b/i],
      [6, /\bpartition\b/i],
      [7, /for\s+(\w+)\s+in\s+\w+\s+if\s+\1\s*<\s*\w+|\.filter\(\s*\(?\s*(\w+)\s*\)?\s*=>\s*\2\s*<\s*\w+/],
      // Recurse on both sides of a partition index: f(lo, q - 1) ... f(q + 1, hi).
      [6, /\w+\([^)\n]*\b(\w+)\s*-\s*1\s*\)[\s\S]{0,60}\w+\([^)\n]*\b\1\s*\+\s*1\b/],
      // Lomuto-style pivot taken from the last element.
      [3, /\b\w+\s*=\s*\w+\[\s*(hi|high|r|right|end)\s*\]/],
      [2, (ctx) => ctx.recursive],
    ],
    anti: [[6, SPLIT_RECURSION]],
  },
  {
    key: 'heap',
    name: 'Heap Sort',
    explanation:
      'This looks like **Heap Sort** - it builds a heap and repeatedly extracts the max/min to produce sorted output. Time complexity: O(n log n).',
    names: /heapsort/,
    signals: [
      [7, /\bheapify\b|\bsift_?down\b/i],
      [6, /2\s*\*\s*\w+\s*\+\s*1/],
      [2, /2\s*\*\s*\w+\s*\+\s*2/],
      [3, /heappush|heappop|heapq/i],
    ],
    anti: [[8, /\.next\b/], [6, /\bdist\b|\bINF\b|graph/i]],
  },

  // ---------- Search ----------
  {
    key: 'binary',
    name: 'Binary Search',
    explanation:
      'This appears to be **Binary Search** - it repeatedly halves a sorted search space by comparing the target to the middle element. Time complexity: O(log n).',
    names: /binarysearch|bsearch/,
    signals: [
      [6, /\w+\s*=\s*\(*\s*\w+\s*\+\s*\(?\s*\w+\s*(-\s*\w+\s*)?\)?\s*\)?\s*(\/\/?\s*2|>>>?\s*1)/],
      [4, /while\s*\(?\s*\w+\s*<=\s*\w+\s*\)?/],
      [5, /(\w+)\s*=\s*(\w+)\s*\+\s*1[\s\S]*\w+\s*=\s*\2\s*-\s*1|(\w+)\s*=\s*(\w+)\s*-\s*1[\s\S]*\w+\s*=\s*\4\s*\+\s*1/],
    ],
    anti: [[8, /\bpivot\b|\bpartition\b/i], [6, SPLIT_RECURSION]],
  },
  {
    key: 'linear',
    name: 'Linear Search',
    explanation:
      'This looks like **Linear Search** - it scans each element in sequence until the target is found. Time complexity: O(n).',
    names: /linearsearch|sequentialsearch/,
    signals: [
      [6, /if\s*\(?\s*\w+\[\s*(\w+)\s*\]\s*==\s*\w+\s*\)?\s*:?\s*return\s+\1\b/],
      [2, /return\s+-\s*1/],
    ],
    anti: [[6, /\w+\s*=\s*\(*\s*\w+\s*\+\s*\(?\s*\w+[^\n]*(\/\/?\s*2|>>)/]],
  },

  // ---------- Graph ----------
  {
    key: 'bfs',
    name: 'Breadth-First Search (BFS)',
    explanation:
      'This appears to be **Breadth-First Search (BFS)** - it explores a graph level by level using a FIFO queue. Time complexity: O(V + E).',
    names: /^bfs|breadthfirst/,
    signals: [
      [6, /popleft|\.shift\(\)|\.poll\(\)|\.dequeue\(\)|\.front\(\)/],
      [3, /\bqueue\b|\bdeque\b|\bQueue\b/],
      [3, (ctx) => ADJ.test(ctx.body) && /\b(visited|seen)\b/.test(ctx.body)],
    ],
    anti: [[6, /\bstack\b/i], [6, /\.left\b|\.right\b/], [8, /in_?deg|indegree/i], [6, /PriorityQueue|heapq|\bINF\b/], [6, /\.neighbors\b/]],
  },
  {
    key: 'dfs',
    name: 'Depth-First Search (DFS)',
    explanation:
      'This looks like **Depth-First Search (DFS)** - it explores as far as possible along each branch before backtracking, using recursion or a stack. Time complexity: O(V + E).',
    names: /^dfs|depthfirst/,
    signals: [
      [6, (ctx) => ctx.recursive && ADJ.test(ctx.body) && /\b(visited|seen)\b/.test(ctx.body)],
      [6, (ctx) => /(\w+)\s*=\s*\[\s*\w+\s*\][\s\S]*\b\1\.pop\(\)/.test(ctx.body) && ADJ.test(ctx.body)],
      [3, /\bstack\b/i],
      [2, /\b(visited|seen)\b/],
    ],
    anti: [[6, /\bqueue\b|popleft|\.shift\(\)|\.poll\(\)/i], [6, /\.neighbors\b/], [6, /\.left\b|\.right\b/]],
  },
  {
    key: 'dijkstra',
    name: "Dijkstra's Algorithm",
    explanation:
      "This appears to be **Dijkstra's Algorithm** - it finds shortest paths from a source in a weighted graph using a priority queue of tentative distances. Time complexity: O((V + E) log V).",
    names: /dijkstra|shortestpath/,
    signals: [
      // A heap alone is not Dijkstra (k-th largest, running median, meeting rooms, Prim),
      // and neither is relaxing `d + w < dist[v]` alone (Bellman-Ford, grid DP).
      // Dijkstra is the two together.
      [4, DIJKSTRA_HEAP],
      [2, /\bINF\b/],
      // Relax with a check (`d + w < dist[v]`), or the lazy form that pushes the summed
      // distance and skips nodes already settled (`heappush(h, (t + w, v))`).
      [5, (ctx) => DIJKSTRA_HEAP.test(ctx.body) && /[\w\]]\s*\+\s*\w+(\[[^\]\n]*\])?\s*<\s*\w+\[|(?:heappush|\.push|\.add|\.offer|\.emplace)\([^\n]*[\w\]]\s*\+\s*\w/.test(ctx.body)],
    ],
    anti: [[8, /\.next\b/]],
  },
  {
    key: 'number-of-islands',
    name: 'Number of Islands',
    explanation:
      'This looks like **Number of Islands** - it counts connected components of land cells in a grid using DFS/BFS flood fill. Time complexity: O(rows × cols).',
    names: /numislands|numberofislands|countislands/,
    signals: [
      [6, new RegExp(`${cell(IDX, IDX)}\\s*[!=]=\\s*['"]?[01]['"]?`)],
      [4, /\w+\(\s*\w+\s*\+\s*1\s*,\s*\w+\s*\)[\s\S]*\w+\(\s*\w+\s*,\s*\w+\s*-\s*1\s*\)/],
      [2, /\b(count|islands?|n)\s*(\+=\s*1|\+\+)/],
    ],
  },
  {
    key: 'course-schedule',
    name: 'Course Schedule (Topological Sort)',
    explanation:
      'This appears to be **Course Schedule** - it detects whether a dependency graph can be completed via topological sort / cycle detection. Time complexity: O(V + E).',
    names: /courseschedule|canfinish|toposort|topologicalsort/,
    signals: [
      [9, /in_?deg|indegree|topolog/i],
      [4, /prerequisit|\bcourses?\b/i],
      [3, /\bvisiting\b|\bstate\[\s*\w+\s*\]\s*==\s*1/],
    ],
  },
  {
    key: 'clone-graph',
    name: 'Clone Graph',
    explanation:
      'This looks like **Clone Graph** - it deep-copies a graph by mapping each node to its clone while traversing neighbors. Time complexity: O(V + E).',
    names: /clonegraph|copygraph/,
    signals: [
      [5, /\.neighbors\b/],
      [4, /\bnew\s+Node\s*\(|\bNode\s*\(\s*\w+\.val/],
      [4, /\.neighbors\.(append|push|add)\(/],
    ],
  },

  // ---------- Trees ----------
  {
    key: 'invert-tree',
    name: 'Invert Binary Tree',
    explanation:
      'This appears to be **Invert Binary Tree** - it mirrors a tree by swapping the left and right child of every node. Time complexity: O(n).',
    names: /inverttree|invertbinarytree|mirrortree|mirror/,
    signals: [
      [8, /(\w+)\.left\s*,\s*\1\.right\s*=|\.left\s*=\s*\w+\(\s*\w+\.right\s*\)|\.left\s*=\s*\w+\.right\b/],
    ],
  },
  {
    key: 'max-depth-tree',
    name: 'Maximum Depth of Binary Tree',
    explanation:
      'This looks like **Maximum Depth of Binary Tree** - it returns the longest root-to-leaf path length via recursion. Time complexity: O(n).',
    names: /maxdepth|treeheight|^height$|^depth$/,
    signals: [
      [8, /1\s*\+\s*max\s*\([^\n]*\.left[^\n]*\.right|max\s*\([^\n]*\.left[^\n]*\.right[^\n]*\)\s*\+\s*1/],
      // (Depths saved in variables first, `a = f(t.left) ... max(a, b) + 1`, match this
      // through the inlined body.)
    ],
    // Diameter and Balanced Tree save both child depths too, then add or compare them.
    anti: [[6, (ctx) => {
      const [l, r] = childDepths(ctx.body);
      return Boolean(l) && new RegExp(`\\b(?:${l}\\s*\\+\\s*${r}|${r}\\s*\\+\\s*${l}|abs\\(\\s*(?:${l}\\s*-\\s*${r}|${r}\\s*-\\s*${l}))\\b`).test(ctx.body);
    }]],
  },
  {
    key: 'level-order',
    name: 'Binary Tree Level Order Traversal',
    explanation:
      'This appears to be **Level Order Traversal** - a BFS over a tree that groups nodes by depth using a queue. Time complexity: O(n).',
    names: /levelorder/,
    signals: [
      [6, (ctx) => /\.left\b/.test(ctx.body) && /popleft|\.shift\(\)|\.poll\(\)|\.front\(\)|\bqueue\b/i.test(ctx.body)],
      [5, /range\(\s*len\(\s*\w+\s*\)\s*\)|\w+\s*=\s*\w+\.(size\(\)|length)\s*;?\s*$[\s\S]{0,80}for/m],
      // Queue-free BFS: the whole level is rebuilt from its own nodes' children,
      // e.g. `layer = layer.flatMap(n => [n.left, n.right])` or
      // `level = [c for n in level for c in (n.left, n.right) if c]`.
      [8, (ctx) => ctx.body.split('\n').some((line) => {
        const m = /^\s*(?:let\s+|const\s+|var\s+)?(\w+)\s*=(?!=)(.*)$/.exec(line);
        // The new level must loop over the old one (`for n in level`, `layer.flatMap(`),
        // not just mention it: diameter's `best = max(best, f(n.left) + f(n.right))` does not.
        const loopsOverSelf = m && new RegExp(`\\bfor\\s+\\w+\\s+in\\s+${m[1]}\\b|\\b${m[1]}\\s*\\.\\s*(?:flatMap|map|reduce|forEach|stream)\\s*\\(`).test(m[2]);
        return loopsOverSelf && /\.left\b/.test(m[2]) && /\.right\b/.test(m[2]);
      })],
      // Recursive DFS that files nodes by depth: when the depth equals the number
      // of levels so far, start a new empty level (`if d == len(res): res.append([])`).
      [8, /(?:==\s*(?:len\(\s*\w+\s*\)|\w+\.(?:length|size\(\)))|(?:len\(\s*\w+\s*\)|\w+\.(?:length|size\(\)))\s*==)[\s\S]{0,60}?\.(?:append|push|add|push_back|emplace_back)\(\s*(?:\[\s*\]|\{\s*\}|new\s+\w+|vector|list\(\s*\)|\))/],
      [4, /\w+\(\s*\w+\.left\s*,\s*\w+\s*\+\s*1\b/],
    ],
    // A level-order traversal walks a tree. Without any child links, a size loop
    // (`for i in range(len(x))`) or a `len(path) == len(nums)` check is just array code.
    anti: [[10, (ctx) => !/\.(?:left|right|children)\b/.test(ctx.body)]],
  },
  {
    key: 'validate-bst',
    name: 'Validate Binary Search Tree',
    explanation:
      'This looks like **Validate BST** - it verifies BST ordering by carrying a valid (min, max) range down the recursion. Time complexity: O(n).',
    names: /isvalidbst|validbst|validatebst|isbst/,
    signals: [
      [8, /\w+\(\s*\w+\.left\s*,\s*\w+\s*,\s*\w+\.val\s*\)|\w+\(\s*\w+\.right\s*,\s*\w+\.val\s*,\s*\w+\s*\)/],
      [3, /\bINF\b|-\s*INF\b|Long\.MIN_VALUE|MIN_VALUE/],
      // In-order check: fail if a node is not above the previous one, then remember it.
      // `if prev and prev.val >= cur.val: return false` ... `prev = cur`.
      [8, (ctx) => [...ctx.body.matchAll(/(\w+)\.val\s*(>=|<=)\s*(\w+)\.val[^\n]*(?:\n[^\n]*)?\breturn\s+false\b/g)]
        .some(([, x, op, y]) => {
          const [prev, cur] = op === '>=' ? [x, y] : [y, x];
          return prev !== cur && new RegExp(`(?<![.\\w])${prev}\\s*=\\s*${cur}\\b(?!\\.)`).test(ctx.body);
        })],
    ],
  },
  {
    key: 'same-tree',
    name: 'Same Tree',
    explanation:
      'This appears to be **Same Tree** - it checks whether two binary trees are structurally identical with equal values. Time complexity: O(n).',
    names: /issametree|sametree|identicaltrees?/,
    signals: [
      [9, /\w+\(\s*(\w+)\.left\s*,\s*(\w+)\.left\s*\)[\s\S]{0,40}\w+\(\s*\1\.right\s*,\s*\2\.right\s*\)/],
      [3, /(\w+)\.val\s*!=\s*(\w+)\.val/],
    ],
  },

  // ---------- Dynamic Programming ----------
  {
    key: 'fibonacci',
    name: 'Fibonacci (Recursion)',
    explanation:
      'This looks like **Fibonacci (Recursion)** - it computes F(n) = F(n-1) + F(n-2) with plain recursion. Time complexity: O(2ⁿ) without memoization.',
    names: /^fib/,
    signals: [[8, /(\w+)\(\s*\w+\s*-\s*1[^)]*\)\s*\+\s*\1\(\s*\w+\s*-\s*2/]],
    anti: [[7, /dp\s*\[|memo|lru_cache|@cache\b|tabulat/i]],
  },
  {
    key: 'fibonacci-dp',
    name: 'Fibonacci (Dynamic Programming)',
    explanation:
      'This appears to be **Fibonacci (DP)** - it computes F(n) bottom-up (or memoized) to avoid recomputation. Time complexity: O(n).',
    names: /^fib/,
    signals: [
      [7, /memo|lru_cache|@cache\b|tabulat/i],
      [4, /(\w+)\[\s*(\w+)\s*\]\s*=\s*\1\[\s*\2\s*-\s*1\s*\]\s*\+\s*\1\[\s*\2\s*-\s*2\s*\]/],
    ],
  },
  {
    key: 'coin-change',
    name: 'Coin Change',
    explanation:
      'This looks like **Coin Change** - a DP that finds the fewest coins summing to a target amount. Time complexity: O(amount × coins).',
    names: /coinchange|mincoins/,
    signals: [
      [6, /\bcoins?\b[\s\S]{0,60}\bamount\b/i],
      [8, /min\(\s*(\w+)\[\s*\w+\s*\]\s*,\s*\1\[\s*\w+\s*-\s*\w+\s*\]\s*\+\s*1\s*\)/],
    ],
  },
  {
    key: 'climbing-stairs',
    name: 'Climbing Stairs',
    explanation:
      'This appears to be **Climbing Stairs** - a DP where ways(i) = ways(i-1) + ways(i-2). Time complexity: O(n).',
    names: /climbstairs|climbingstairs/,
    signals: [
      [4, /(\w+)\[\s*(\w+)\s*\]\s*=\s*\1\[\s*\2\s*-\s*1\s*\]\s*\+\s*\1\[\s*\2\s*-\s*2\s*\]/],
      [4, /\b(\w+)\s*,\s*(\w+)\s*=\s*\2\s*,\s*\1\s*\+\s*\2\b|(\w+)\s*=\s*(\w+)\s*\+\s*(\w+)\s*;\s*\4\s*=\s*\5\s*;\s*\5\s*=\s*\3/],
      [2, /\b(stairs?|steps?|ways)\b/i],
    ],
  },
  {
    key: 'house-robber',
    name: 'House Robber',
    explanation:
      'This looks like **House Robber** - a DP choosing the max sum of non-adjacent elements. Time complexity: O(n).',
    names: /^rob$|^robhouse|houserobber/,
    signals: [[8, robberStep], [8, takeSkipStep], [2, /\b(houses?|rob)\b/i]],
    // Tree DFS like Diameter (best = max(best, l + r)) has the same shape, but this is the array problem.
    anti: [[8, kadaneStep], [6, /\.left\b[\s\S]*\.right\b/]],
  },
  {
    key: 'longest-common-subsequence',
    name: 'Longest Common Subsequence',
    explanation:
      'This appears to be **Longest Common Subsequence** - a 2-D DP over two strings. Time complexity: O(m × n).',
    names: /longestcommonsubsequence|^lcs$/,
    signals: [
      [8, new RegExp(`${cell(IDX + '-\\s*1\\s*', IDX + '-\\s*1\\s*')}\\s*\\+\\s*1`)],
      [4, /max\(\s*\w+\[\s*\w+\s*-\s*1\s*\]\[\s*\w+\s*\]\s*,\s*\w+\[\s*\w+\s*\]\[\s*\w+\s*-\s*1\s*\]/],
    ],
  },
  {
    key: 'longest-increasing-subsequence',
    name: 'Longest Increasing Subsequence',
    explanation:
      'This looks like **Longest Increasing Subsequence** - DP (or patience sorting) for the longest strictly increasing subsequence. Time complexity: O(n log n).',
    names: /longestincreasingsubsequence|lengthoflis|^lis$/,
    signals: [
      [8, /max\(\s*(\w+)\[\s*(\w+)\s*\]\s*,\s*\1\[\s*(\w+)\s*\]\s*\+\s*1\s*\)/],
      [7, /bisect|lower_bound|\btails\b|binarySearch\(/],
    ],
  },
  {
    key: 'word-break',
    name: 'Word Break',
    explanation:
      'This appears to be **Word Break** - a DP testing whether a string can be segmented into dictionary words. Time complexity: O(n² × m).',
    names: /wordbreak/,
    signals: [
      [4, /word_?dict|dictionary|\bwords\b|wordSet/i],
      [3, /\[\s*false\s*\]\s*\*|fill\(\s*false\s*\)|new\s+boolean\[/],
      [3, /\.slice\(|\.substring\(|\[[^\][\n]*:[^\][\n]*\]/],
    ],
  },
  {
    key: 'unique-paths',
    name: 'Unique Paths',
    explanation:
      'This looks like **Unique Paths** - grid DP counting paths from top-left to bottom-right. Time complexity: O(m × n).',
    names: /uniquepaths|countpaths/,
    signals: [
      [8, /(\w+)\[\s*(\w+)\s*-\s*1\s*\]\[\s*(\w+)\s*\]\s*\+\s*\1\[\s*\2\s*\]\[\s*\3\s*-\s*1\s*\]/],
    ],
  },
  {
    key: 'jump-game',
    name: 'Jump Game',
    explanation:
      'This appears to be **Jump Game** - a greedy check of whether the last index is reachable. Time complexity: O(n).',
    names: /jumpgame|canjump/,
    signals: [
      [8, /max\(\s*(\w+)\s*,\s*(\w+)\s*\+\s*\w+\[\s*\2\s*\]\s*\)/],
      // The same with enumerate: `for i, n in enumerate(nums): reach = max(reach, i + n)`.
      [8, /\bfor\s+(\w+)\s*,\s*(\w+)\s+in\s+enumerate\([\s\S]*max\(\s*\w+\s*,\s*(?:\1\s*\+\s*\2|\2\s*\+\s*\1)\s*\)/],
      [6, /(\w+)\s*\+\s*\w+\[\s*\1\s*\]\s*>=/],
      [3, /\b(reach|goal|farthest|furthest)\b/i],
    ],
  },

  // ---------- Arrays & Strings ----------
  {
    key: 'two-sum',
    name: 'Two Sum',
    explanation:
      'This looks like **Two Sum** - it finds two indices whose values sum to a target using a hash map of complements. Time complexity: O(n).',
    names: /twosum/,
    signals: [
      [5, /\btarget\s*-/],
      [7, /(has|containsKey|count|find)\s*\(\s*\w+\s*-\s*\w+|\w+\s*-\s*\w+(\[\s*\w+\s*\])?\s+in\s+\w+/],
      [4, /\b(complement|need|diff)\b/],
      [3, /\.(set|put)\(\s*\w+\[\s*\w+\s*\]\s*,\s*\w+\s*\)|\w+\[\s*\w+(\[\s*\w+\s*\])?\s*\]\s*=\s*\w+\s*$/m],
    ],
    anti: [[8, /\.left\b|\.next\b/], [4, /\bINF\b/]],
  },
  {
    key: '3sum',
    name: '3Sum',
    explanation:
      'This appears to be **3Sum** - it sorts the array and uses two pointers to find triplets summing to zero. Time complexity: O(n²).',
    names: /threesum|3sum/,
    signals: [
      [7, /\w+\[\s*\w+\s*\]\s*\+\s*\w+\[\s*\w+\s*\]\s*\+\s*\w+\[\s*\w+\s*\]/],
      [5, /\btriplet/i],
      [3, /\w+\[\s*(\w+)\s*\]\s*==\s*\w+\[\s*\1\s*-\s*1\s*\]/],
    ],
  },
  {
    key: 'container-most-water',
    name: 'Container With Most Water',
    explanation:
      'This looks like **Container With Most Water** - two pointers converge from the ends, tracking the max area. Time complexity: O(n).',
    names: /maxarea|mostwater|containerwithmostwater/,
    signals: [
      [8, /min\(\s*\w+\[\s*\w+\s*\]\s*,\s*\w+\[\s*\w+\s*\]\s*\)\s*\*|\*\s*min\(\s*\w+\[\s*\w+\s*\]\s*,/],
      [3, /\b(area|height)\b/i],
    ],
  },
  {
    key: 'maximum-subarray',
    name: "Maximum Subarray (Kadane's)",
    explanation:
      "This appears to be **Maximum Subarray (Kadane's Algorithm)** - it tracks the best running sum to find the max contiguous subarray. Time complexity: O(n).",
    names: /maxsubarray|maximumsubarray|kadane/,
    signals: [[8, kadaneStep], [5, /max_?(so_?far|ending|current)\b/i]],
  },
  {
    key: 'maximum-product-subarray',
    name: 'Maximum Product Subarray',
    explanation:
      'This looks like **Maximum Product Subarray** - it tracks running max and min products (to handle negatives). Time complexity: O(n).',
    names: /maxproduct|maximumproductsubarray/,
    signals: [
      [8, (ctx) => /\bmax\([^\n]*\*/.test(ctx.body) && /\bmin\([^\n]*\*/.test(ctx.body)],
      [5, (ctx) => /\w+\s*\*\s*\w+/.test(ctx.body) && /\bmax\(\s*\w+\s*\)/.test(ctx.body) && /\bmin\(\s*\w+\s*\)/.test(ctx.body)],
    ],
    anti: [[6, /\.left\b|\.next\b/]],
  },
  {
    key: 'product-except-self',
    name: 'Product of Array Except Self',
    explanation:
      'This appears to be **Product of Array Except Self** - it builds prefix and suffix products without division. Time complexity: O(n).',
    names: /productexceptself/,
    signals: [
      [4, /\bprefix\b|\bsuffix\b/i],
      [7, (ctx) => /\*=/.test(ctx.body) && /range\([^)]*-\s*1\s*,\s*-\s*1\s*,\s*-\s*1\s*\)|for\s*\([^;]*=\s*\w+(\.length)?\s*-\s*1\s*;[^;]*>=\s*0/.test(ctx.body)],
    ],
    anti: [[8, /\.left\b|\.next\b/]],
  },
  {
    key: 'contains-duplicate',
    name: 'Contains Duplicate',
    explanation:
      'This looks like **Contains Duplicate** - it checks for repeats using a set. Time complexity: O(n).',
    names: /containsduplicate|hasduplicate/,
    signals: [
      [7, /len\s*\(\s*set\s*\(|new\s+Set\s*\([^)]*\)\.size|\.size\(\)\s*[!<]=?\s*\w+\.(length|size)/],
      [7, /if\s*\(?\s*(\w+\s+in\s+\w+|\w+\.(has|contains)\(\s*\w+\s*\))\s*\)?\s*:?\s*return\s+true/],
    ],
    anti: [[6, /\.next\b|\.left\b|\bneighbors\b/]],
  },
  {
    key: 'group-anagrams',
    name: 'Group Anagrams',
    explanation:
      'This appears to be **Group Anagrams** - it buckets words by a canonical (sorted or count) key. Time complexity: O(n × k log k).',
    names: /groupanagrams/,
    signals: [
      [5, /sorted\s*\(\s*\w+\s*\)|\.split\(\s*['"]{2}\s*\)\.sort\(\)|Arrays\.sort\(\s*\w+\s*\)\s*;[\s\S]{0,60}new\s+String/],
      [4, /defaultdict\(\s*list\s*\)|\.(push|append|add)\(\s*\w+\s*\)/],
    ],
    anti: [[8, /sorted\s*\(\s*\w+\s*\)\s*==\s*sorted/]],
  },
  {
    key: 'valid-anagram',
    name: 'Valid Anagram',
    explanation:
      'This looks like **Valid Anagram** - it checks two strings have identical character counts. Time complexity: O(n).',
    names: /isanagram|validanagram/,
    signals: [
      [9, /sorted\s*\(\s*\w+\s*\)\s*==\s*sorted\s*\(|Counter\(\s*\w+\s*\)\s*==\s*Counter\(/],
      // Count up over one string and down over the other, in the same map.
      // (Longest Substring also counts up and down, but over one string.)
      [8, (ctx) => {
        const strings = new Set([...ctx.body.matchAll(/\bfor\b[^\n]*?(?:\b(?:in|of)\s+|:\s*)(\w+)/g)].map((m) => m[1]));
        if (strings.size < 2) return false;
        const up = /(\w+)\[\s*(\w+)\s*\]\s*(?:\+\+|\+=\s*1|=\s*\(?\s*\1\[\s*\2\s*\]\s*(?:or\s*0\s*\)?)?\s*\+\s*1)|(\w+)\[\s*(\w+)\s*\]\s*=\s*\3\.get\(\s*\4\s*,\s*0\s*\)\s*\+\s*1/.exec(ctx.body);
        const map = up && (up[1] || up[3]);
        return Boolean(map) && new RegExp(`\\b${map}\\[[^\\]]+\\]\\s*(?:--|-=\\s*1)|--\\s*${map}\\[`).test(ctx.body);
      }],
      [6, /\[\s*26\s*\]|-\s*'a'/],
    ],
  },
  {
    key: 'valid-parentheses',
    name: 'Valid Parentheses',
    explanation:
      'This appears to be **Valid Parentheses** - it uses a stack to match opening and closing brackets. Time complexity: O(n).',
    names: /validparenthes|isvalid$|isbalanced|balancedbrackets|validbrackets/,
    signals: [
      [7, (ctx) => /['"][([{]['"]/.test(ctx.body) && /['"][)\]}]['"]/.test(ctx.body) && /\.pop\(\)/.test(ctx.body)],
      [3, /\bstack\b|\bst\b/],
    ],
  },
  {
    key: 'valid-palindrome',
    name: 'Valid Palindrome',
    explanation:
      'This looks like **Valid Palindrome** - two pointers move inward comparing characters. Time complexity: O(n).',
    names: /ispalindrome|validpalindrome/,
    signals: [
      [5, /isalnum|isLetterOrDigit|\[\^a-z0-9\]|\[\^a-zA-Z0-9\]/],
      [5, /\[\s*::\s*-\s*1\s*\]\s*$|==\s*\w+\[\s*::\s*-\s*1\s*\]|\.reverse\(\)/m],
      [4, /\w+\[\s*(\w+)\s*\]\s*!=\s*\w+\[\s*(\w+)\s*\][\s\S]{0,80}\1\s*(\+\+|\+=\s*1)/],
    ],
    anti: [[6, /\.next\b|\.left\b/]],
  },
  {
    key: 'longest-substring',
    name: 'Longest Substring Without Repeating Characters',
    explanation:
      'This appears to be **Longest Substring Without Repeating Characters** - a sliding window tracks the current unique-character window. Time complexity: O(n).',
    names: /lengthoflongestsubstring|longestsubstring/,
    signals: [
      [6, /max\(\s*\w+\s*,\s*\w+\s*-\s*\w+\s*\+\s*1\s*\)/],
      [4, /while\s*\(?\s*\w+\.(contains|has)\(|while\s+\w+\[\s*\w+\s*\]\s+in\s+\w+|\[\s*\w+\s*\]\s*>=\s*\w+/],
      [3, /\b(window|start|last)\b/],
    ],
  },
  {
    key: 'merge-intervals',
    name: 'Merge Intervals',
    explanation:
      'This looks like **Merge Intervals** - it sorts by start then merges overlapping intervals. Time complexity: O(n log n).',
    names: /mergeintervals/,
    signals: [
      [6, /sort\([^)\n]*\[\s*0\s*\]/],
      [6, /\[\s*-\s*1\s*\]\[\s*1\s*\]|\[\s*\w+\.length\s*-\s*1\s*\]\[\s*1\s*\]|size\(\)\s*-\s*1\s*\)\[\s*1\s*\]|\.back\(\)\[\s*1\s*\]/],
      [3, /\boverlap|\binterval/i],
    ],
    anti: [[6, /\bnew_?interval\b/i]],
  },
  {
    key: 'insert-interval',
    name: 'Insert Interval',
    explanation:
      'This appears to be **Insert Interval** - it inserts a new interval into a sorted list and merges overlaps. Time complexity: O(n).',
    names: /insertinterval/,
    signals: [
      [9, /\bnew_?interval\b/i],
      // The new interval absorbs an overlapping one by taking the smaller start:
      // `add[0] = min(add[0], iv[i][0])` or `start = min(start, iv[i][0])`.
      [8, /(\w+)\[0\]\s*=\s*min\(\s*(?:\1\[0\]\s*,\s*\w+\[[^\]]+\]\[0\]|\w+\[[^\]]+\]\[0\]\s*,\s*\1\[0\])\s*\)|(?<![.\w])(\w+)\s*=\s*min\(\s*(?:\2\s*,\s*\w+\[[^\]]+\]\[0\]|\w+\[[^\]]+\]\[0\]\s*,\s*\2)\s*\)/],
      // Intervals that end before the new one starts are copied first: `iv[i][1] < add[0]`.
      [4, /\w+\[[^\]]+\]\[1\]\s*<\s*\w+\[0\]/],
    ],
  },
  {
    key: 'meeting-rooms',
    name: 'Meeting Rooms',
    explanation:
      'This looks like **Meeting Rooms** - it sorts intervals to check for (or count) overlapping meetings. Time complexity: O(n log n).',
    names: /meetingroom|canattend|minmeetingrooms/,
    signals: [
      [8, /\[\s*(\w+)\s*\]\[\s*0\s*\]\s*<\s*\w+\[\s*\1\s*-\s*1\s*\]\[\s*1\s*\][\s\S]{0,20}return\s+false/],
      [4, /\b(meetings?|rooms?)\b/i],
    ],
  },

  // ---------- Linked Lists ----------
  {
    key: 'reverse-list',
    name: 'Reverse Linked List',
    explanation:
      'This appears to be **Reverse Linked List** - it re-points each node to its predecessor with prev/curr/next pointers. Time complexity: O(n).',
    names: /reverselist|reverselinkedlist/,
    signals: [
      [8, (ctx) => {
        const starts = [...ctx.body.matchAll(/\b(\w+)\s*=\s*None\b/g)].map((m) => m[1]);
        return starts.some((v) => new RegExp(`\\.next\\s*(,[^=\\n]*)?=\\s*${v}\\b`).test(ctx.body));
      }],
      [3, /\bprev\b/],
    ],
    anti: [[6, /\.next\.next\b/]],
  },
  {
    key: 'merge-two-lists',
    name: 'Merge Two Sorted Lists',
    explanation:
      'This looks like **Merge Two Sorted Lists** - it splices two sorted linked lists into one. Time complexity: O(n + m).',
    names: /mergetwolists|mergetwosortedlists|mergelists/,
    signals: [
      [8, /\.next\s*=\s*\w+\s*or\s*\w+|\.next\s*=\s*\(?\s*\w+\s*!=\s*None\s*\)?\s*\?/],
      [4, /(\w+)\.val\s*[<>]=?\s*(\w+)\.val/],
      [2, /\b(dummy|tail)\b/],
      // Recursive merge: a node's next becomes the merge of its own next with the other list.
      [8, /(\w+)\.next\s*=\s*\w+\(\s*(?:\1\.next\s*,\s*\w+|\w+\s*,\s*\1\.next)\s*\)/],
    ],
    anti: [[6, /heapq|PriorityQueue/]],
  },
  {
    key: 'detect-cycle',
    name: 'Linked List Cycle',
    explanation:
      "This appears to be **Linked List Cycle** - Floyd's fast/slow pointers detect a loop. Time complexity: O(n).",
    names: /hascycle|detectcycle|linkedlistcycle/,
    signals: [
      [6, /=\s*\w+\.next\.next\b/],
      [5, /if\s*\(?\s*\w+\s*(==|is)\s*\w+\s*\)?\s*:?\s*return\s+true/],
    ],
    anti: [[6, /(\w+)\.next\s*=\s*\1\.next\.next/], [6, /\bsecond\b|\bprev\b/]],
  },
  {
    key: 'remove-nth',
    name: 'Remove Nth Node From End',
    explanation:
      'This looks like **Remove Nth Node From End** - two pointers spaced n apart find the node to unlink. Time complexity: O(n).',
    names: /removenth/,
    signals: [[8, /(\w+)\.next\s*=\s*\1\.next\.next/]],
  },
  {
    key: 'reorder-list',
    name: 'Reorder List',
    explanation:
      'This appears to be **Reorder List** - it splits, reverses the second half, then interleaves the halves. Time complexity: O(n).',
    names: /reorderlist/,
    signals: [
      [6, (ctx) => /\.next\.next\b/.test(ctx.body) && /\bprev\b|\bsecond\b/.test(ctx.body) && /\.next\s*=\s*None/.test(ctx.body)],
      // Nodes kept in an array and linked from both ends: a[i].next = a[j] and a[j].next = a[i].
      [8, (ctx) => [...ctx.body.matchAll(/(\w+)\[\s*(\w+)\s*\]\.next\s*=\s*\1\[\s*(\w+)\s*\]/g)]
        .some(([, arr, i, j]) => i !== j && new RegExp(`\\b${arr}\\[\\s*${j}\\s*\\]\\.next\\s*=\\s*${arr}\\[\\s*${i}\\s*\\]`).test(ctx.body))],
    ],
  },
  {
    key: 'merge-k-lists',
    name: 'Merge k Sorted Lists',
    explanation:
      'This looks like **Merge k Sorted Lists** - it merges k lists, typically with a min-heap. Time complexity: O(N log k).',
    names: /mergeklists|mergeksorted/,
    signals: [[9, (ctx) => /heapq|PriorityQueue|priority_queue/.test(ctx.body) && /\.next\b/.test(ctx.body)]],
  },

  // ---------- Recursion ----------
  {
    key: 'recursion',
    name: 'Factorial (Recursion)',
    explanation:
      'This appears to be **Factorial** - a classic recursion where n! = n × (n-1)!. Time complexity: O(n).',
    names: /factorial|^fact$/,
    signals: [[8, /\b(\w+)\s*\*\s*\w+\(\s*\1\s*-\s*1\s*\)/]],
  },
  {
    key: 'tower-hanoi',
    name: 'Tower of Hanoi',
    explanation:
      'This looks like **Tower of Hanoi** - a recursive puzzle moving a stack of disks between pegs. Time complexity: O(2ⁿ).',
    names: /hanoi/,
    signals: [
      [8, /(\w+)\(\s*(\w+)\s*-\s*1\s*,[^)]*,[^)]*\)[\s\S]*\b\1\(\s*\2\s*-\s*1\s*,[^)]*,/],
      [3, /\b(disks?|pegs?|rods?)\b/i],
    ],
  },
];

// ---------- Scoring ----------

function scoreAlgorithm(algo, ctx) {
  let score = 0;
  let definitive = false;
  let hits = 0;

  if (ctx.names.some((n) => algo.names.test(n))) {
    score += NAME_WEIGHT;
    definitive = true;
    hits += 1;
  } else if (algo.names.source.replace(/[$^]/g, '') && new RegExp(algo.names.source.replace(/[$^]/g, '')).test(ctx.comments)) {
    score += COMMENT_WEIGHT;
    hits += 1;
  }

  // Every rule is checked on the code as written and with saved values written in place.
  const check = (test, c) => (typeof test === 'function' ? test(c) : test.test(c.body));
  const inlinedCtx = ctx.inlined !== ctx.body ? { ...ctx, body: ctx.inlined } : null;
  const passes = (test) => check(test, ctx) || (inlinedCtx !== null && check(test, inlinedCtx));
  for (const [weight, test] of algo.signals) {
    if (passes(test)) {
      score += weight;
      hits += 1;
    }
  }
  for (const [weight, test] of algo.anti || []) {
    if (passes(test)) score -= weight;
  }
  return { score, definitive, hits };
}

/**
 * Score `code` against every algorithm and return the best match.
 * @param {string} code
 * @returns {{ key: string|null, name: string|null, confidence: number, explanation: string, alternatives: Array<{key:string,name:string,score:number}> }}
 */
export function detectAlgorithm(code) {
  if (!code || !code.trim()) {
    return {
      key: null,
      name: null,
      confidence: 0,
      explanation: 'No code provided. Paste some code to analyze.',
      alternatives: [],
    };
  }

  const ctx = prepare(code);
  const scored = [];
  for (const algo of ALGORITHMS) {
    const { score, definitive, hits } = scoreAlgorithm(algo, ctx);
    if (score > 0) scored.push({ key: algo.key, name: algo.name, score, definitive, hits, explanation: algo.explanation });
  }

  scored.sort((a, b) => b.score - a.score);

  if (scored.length === 0 || scored[0].score < MIN_SCORE) {
    return {
      key: null,
      name: null,
      confidence: 0,
      explanation:
        'Could not confidently identify the algorithm. Try pasting the whole function, or name it after the algorithm (e.g. `quickSort`, `twoSum`).',
      alternatives: [],
    };
  }

  const best = scored[0];
  const runnerUp = scored[1];
  const margin = best.score - (runnerUp ? runnerUp.score : 0);

  return {
    key: best.key,
    name: best.name,
    confidence: computeConfidence(best, margin),
    explanation: best.explanation,
    alternatives: scored.slice(1, 4).map(({ key, name, score }) => ({ key, name, score })),
  };
}

// Map a raw score + margin over the runner-up into a 0-99 confidence percentage.
function computeConfidence(best, margin) {
  // Diminishing-returns curve: more evidence -> higher confidence, but never a fake 100%.
  let c = Math.round((100 * best.score) / (best.score + 6));

  // A matching function name is strong evidence on its own.
  if (best.definitive) c = Math.max(c, 88);

  // A close runner-up means the detection is genuinely ambiguous.
  if (!best.definitive) {
    if (margin <= 2) c = Math.min(c, 50);
    else if (margin <= 5) c = Math.min(c, 72);
  }

  return Math.max(10, Math.min(99, c));
}
