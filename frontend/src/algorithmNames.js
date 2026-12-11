import { registry } from './algorithms/registry.js';

// Blind 75 problem keys (also used by the Code Analyzer) mapped to the
// visualizer that shows them. `algo` must be a key in the algorithm registry.
// `exact` is true when that visualizer solves this exact problem, and false
// when it is a stand-in showing a similar pattern (e.g. Clone Graph -> BFS).
export const blind75Mapping = {
  // Array
  'two-sum': { algo: 'twosum', category: 'Array', available: true, exact: true },
  'best-time-stock': { algo: 'besttimestock', category: 'Array', available: true, exact: true },
  'contains-duplicate': { algo: 'containsduplicate', category: 'Array', available: true, exact: true },
  'product-except-self': { algo: 'productexceptself', category: 'Array', available: true, exact: true },
  'maximum-subarray': { algo: 'maxsubarray', category: 'Array', available: true, exact: true },
  'maximum-product-subarray': { algo: 'maxproductsubarray', category: 'Array', available: true, exact: true },
  'find-min-rotated': { algo: 'findminrotated', category: 'Array', available: true, exact: true },
  'search-rotated': { algo: 'binary', category: 'Array', available: true, exact: false },
  '3sum': { algo: 'threesum', category: 'Array', available: true, exact: true },
  'container-most-water': { algo: 'containermostwater', category: 'Array', available: true, exact: true },

  // Dynamic Programming
  'climbing-stairs': { algo: 'fibonacci-dp', category: 'Dynamic Programming', available: true, exact: false },
  'coin-change': { algo: 'coinchange', category: 'Dynamic Programming', available: true, exact: true },
  'house-robber': { algo: 'houserobber', category: 'Dynamic Programming', available: true, exact: true },
  'house-robber-ii': { algo: 'houserobber2', category: 'Dynamic Programming', available: true, exact: true },
  'longest-increasing-subsequence': { algo: 'longestincreasing', category: 'Dynamic Programming', available: true, exact: true },
  'longest-common-subsequence': { algo: 'lcs', category: 'Dynamic Programming', available: true, exact: true },
  'word-break': { algo: 'wordbreak', category: 'Dynamic Programming', available: true, exact: true },
  'combination-sum-iv': { algo: 'combinationsumiv', category: 'Dynamic Programming', available: true, exact: true },
  'decode-ways': { algo: 'decodeways', category: 'Dynamic Programming', available: true, exact: true },
  'unique-paths': { algo: 'uniquepaths', category: 'Dynamic Programming', available: true, exact: true },
  'jump-game': { algo: 'jumpgame', category: 'Dynamic Programming', available: true, exact: true },

  // Graph
  'clone-graph': { algo: 'bfs', category: 'Graph', available: true, exact: false },
  'course-schedule': { algo: 'dfs', category: 'Graph', available: true, exact: false },
  'pacific-atlantic': { algo: 'bfs', category: 'Graph', available: true, exact: false },
  'number-of-islands': { algo: 'bfs', category: 'Graph', available: true, exact: false },
  'longest-consecutive': { algo: 'longestconsecutive', category: 'Graph', available: true, exact: true },
  'graph-valid-tree': { algo: 'dfs', category: 'Graph', available: true, exact: false },

  // Tree
  'max-depth-tree': { algo: 'bst-insert', category: 'Tree', available: true, exact: false },
  'same-tree': { algo: 'bst-search', category: 'Tree', available: true, exact: false },
  'invert-tree': { algo: 'bst-insert', category: 'Tree', available: true, exact: false },
  'tree-max-path-sum': { algo: 'bst-search', category: 'Tree', available: true, exact: false },
  'level-order': { algo: 'bfs', category: 'Tree', available: true, exact: false },
  'serialize-tree': { algo: 'bfs', category: 'Tree', available: true, exact: false },
  'subtree': { algo: 'bst-search', category: 'Tree', available: true, exact: false },
  'construct-tree': { algo: 'bst-insert', category: 'Tree', available: true, exact: false },
  'validate-bst': { algo: 'bst-search', category: 'Tree', available: true, exact: false },
  'kth-smallest-bst': { algo: 'bst-search', category: 'Tree', available: true, exact: false },
  'lca-bst': { algo: 'bst-search', category: 'Tree', available: true, exact: false },

  // String
  'longest-substring': { algo: 'longestsubstring', category: 'String', available: true, exact: true },
  'longest-repeating': { algo: 'longrepeating', category: 'String', available: true, exact: true },
  'valid-anagram': { algo: 'validanagram', category: 'String', available: true, exact: true },
  'group-anagrams': { algo: 'groupanagrams', category: 'String', available: true, exact: true },
  'valid-parentheses': { algo: 'validparentheses', category: 'String', available: true, exact: true },
  'valid-palindrome': { algo: 'validpalindrome', category: 'String', available: true, exact: true },
  'longest-palindrome': { algo: 'longestpalindrome', category: 'String', available: true, exact: true },
  'palindromic-substrings': { algo: 'palindromicsubstrings', category: 'String', available: true, exact: true },

  // Interval
  'insert-interval': { algo: 'insertinterval', category: 'Interval', available: true, exact: true },
  'merge-intervals': { algo: 'mergeintervals', category: 'Interval', available: true, exact: true },
  'non-overlapping-intervals': { algo: 'nonoverlapping', category: 'Interval', available: true, exact: true },
  'meeting-rooms': { algo: 'meetingrooms', category: 'Interval', available: true, exact: true },
  'meeting-rooms-ii': { algo: 'meetingroomsii', category: 'Interval', available: true, exact: true },

  // Linked List
  'reverse-list': { algo: 'reverselist', category: 'Linked List', available: true, exact: true },
  'detect-cycle': { algo: 'detectcycle', category: 'Linked List', available: true, exact: true },
  'merge-two-lists': { algo: 'mergetwolists', category: 'Linked List', available: true, exact: true },
  'merge-k-lists': { algo: 'mergeklists', category: 'Linked List', available: true, exact: true },
  'remove-nth': { algo: 'removenth', category: 'Linked List', available: true, exact: true },
  'reorder-list': { algo: 'reorderlist', category: 'Linked List', available: true, exact: true },
};

// Marker shown next to a Blind 75 problem in the dropdown and status box.
export const BLIND75_MARKERS = {
  exact: { icon: '✅', label: 'Visualizer available' },
  similar: { icon: '🔧', label: 'Similar pattern' },
  missing: { icon: '📝', label: 'To be implemented' },
};

export function blind75Marker(problemKey) {
  const mapping = blind75Mapping[problemKey];
  if (!mapping || !mapping.available) return BLIND75_MARKERS.missing;
  return mapping.exact ? BLIND75_MARKERS.exact : BLIND75_MARKERS.similar;
}

// Turn any algorithm key (a visualizer key, a Blind 75 key, or a Code Analyzer
// key) into a key the setup screen can open. Returns null if there is none.
// The registry and mapping can be passed in so tests can check modified copies.
export function toVisualizerKey(key, algorithms = registry, mapping = blind75Mapping) {
  if (!key) return null;
  if (algorithms[key]) return key;
  const mapped = mapping[key];
  if (mapped && mapped.available && algorithms[mapped.algo]) return mapped.algo;
  return null;
}
