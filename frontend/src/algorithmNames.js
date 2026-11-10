import { algorithmSummaries } from './algorithmSummaries.js';

// Blind 75 problem keys (also used by the Code Analyzer) mapped to the
// visualizer that shows them. `algo` must be a key in algorithmSummaries.
export const blind75Mapping = {
  // Array
  'two-sum': { algo: 'twosum', category: 'Array', available: true },
  'best-time-stock': { algo: 'besttimestock', category: 'Array', available: true },
  'contains-duplicate': { algo: 'containsduplicate', category: 'Array', available: true },
  'product-except-self': { algo: 'productexceptself', category: 'Array', available: true },
  'maximum-subarray': { algo: 'maxsubarray', category: 'Array', available: true },
  'maximum-product-subarray': { algo: 'maxproductsubarray', category: 'Array', available: true },
  'find-min-rotated': { algo: 'findminrotated', category: 'Array', available: true },
  'search-rotated': { algo: 'binary', category: 'Array', available: true },
  '3sum': { algo: 'threesum', category: 'Array', available: true },
  'container-most-water': { algo: 'containermostwater', category: 'Array', available: true },

  // Dynamic Programming
  'climbing-stairs': { algo: 'fibonacci-dp', category: 'Dynamic Programming', available: true },
  'coin-change': { algo: 'coinchange', category: 'Dynamic Programming', available: true },
  'house-robber': { algo: 'houserobber', category: 'Dynamic Programming', available: true },
  'house-robber-ii': { algo: 'houserobber2', category: 'Dynamic Programming', available: true },
  'longest-increasing-subsequence': { algo: 'longestincreasing', category: 'Dynamic Programming', available: true },
  'longest-common-subsequence': { algo: 'lcs', category: 'Dynamic Programming', available: true },
  'word-break': { algo: 'wordbreak', category: 'Dynamic Programming', available: true },
  'combination-sum-iv': { algo: 'combinationsumiv', category: 'Dynamic Programming', available: true },
  'decode-ways': { algo: 'decodeways', category: 'Dynamic Programming', available: true },
  'unique-paths': { algo: 'uniquepaths', category: 'Dynamic Programming', available: true },
  'jump-game': { algo: 'jumpgame', category: 'Dynamic Programming', available: true },

  // Graph
  'clone-graph': { algo: 'bfs', category: 'Graph', available: true },
  'course-schedule': { algo: 'dfs', category: 'Graph', available: true },
  'pacific-atlantic': { algo: 'bfs', category: 'Graph', available: true },
  'number-of-islands': { algo: 'bfs', category: 'Graph', available: true },
  'longest-consecutive': { algo: 'longestconsecutive', category: 'Graph', available: true },
  'graph-valid-tree': { algo: 'dfs', category: 'Graph', available: true },

  // Tree
  'max-depth-tree': { algo: 'bst-insert', category: 'Tree', available: true },
  'same-tree': { algo: 'bst-search', category: 'Tree', available: true },
  'invert-tree': { algo: 'bst-insert', category: 'Tree', available: true },
  'tree-max-path-sum': { algo: 'bst-search', category: 'Tree', available: true },
  'level-order': { algo: 'bfs', category: 'Tree', available: true },
  'serialize-tree': { algo: 'bfs', category: 'Tree', available: true },
  'subtree': { algo: 'bst-search', category: 'Tree', available: true },
  'construct-tree': { algo: 'bst-insert', category: 'Tree', available: true },
  'validate-bst': { algo: 'bst-search', category: 'Tree', available: true },
  'kth-smallest-bst': { algo: 'bst-search', category: 'Tree', available: true },
  'lca-bst': { algo: 'bst-search', category: 'Tree', available: true },

  // String
  'longest-substring': { algo: 'longestsubstring', category: 'String', available: true },
  'longest-repeating': { algo: 'longrepeating', category: 'String', available: true },
  'valid-anagram': { algo: 'validanagram', category: 'String', available: true },
  'group-anagrams': { algo: 'groupanagrams', category: 'String', available: true },
  'valid-parentheses': { algo: 'validparentheses', category: 'String', available: true },
  'valid-palindrome': { algo: 'validpalindrome', category: 'String', available: true },
  'longest-palindrome': { algo: 'longestpalindrome', category: 'String', available: true },
  'palindromic-substrings': { algo: 'palindromicsubstrings', category: 'String', available: true },

  // Interval
  'insert-interval': { algo: 'insertinterval', category: 'Interval', available: true },
  'merge-intervals': { algo: 'mergeintervals', category: 'Interval', available: true },
  'non-overlapping-intervals': { algo: 'nonoverlapping', category: 'Interval', available: true },
  'meeting-rooms': { algo: 'meetingrooms', category: 'Interval', available: true },
  'meeting-rooms-ii': { algo: 'meetingroomsii', category: 'Interval', available: true },

  // Linked List
  'reverse-list': { algo: 'reverselist', category: 'Linked List', available: true },
  'detect-cycle': { algo: 'detectcycle', category: 'Linked List', available: true },
  'merge-two-lists': { algo: 'mergetwolists', category: 'Linked List', available: true },
  'merge-k-lists': { algo: 'mergeklists', category: 'Linked List', available: true },
  'remove-nth': { algo: 'removenth', category: 'Linked List', available: true },
  'reorder-list': { algo: 'reorderlist', category: 'Linked List', available: true },
};

// Turn any algorithm key (a visualizer key, a Blind 75 key, or a Code Analyzer
// key) into a key the setup screen can open. Returns null if there is none.
export function toVisualizerKey(key) {
  if (!key) return null;
  if (algorithmSummaries[key]) return key;
  const mapped = blind75Mapping[key];
  if (mapped && mapped.available && algorithmSummaries[mapped.algo]) return mapped.algo;
  return null;
}
