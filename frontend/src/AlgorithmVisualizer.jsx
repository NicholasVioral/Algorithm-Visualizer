import React, { useState } from 'react';
import './AlgorithmVisualizer.css';
import { detectAlgorithm } from "./codeAnalyzer";
import { registry, inputTypes, categoryOrder } from "./algorithms/registry";
import { blind75Mapping, blind75Marker, BLIND75_MARKERS, toVisualizerKey } from "./algorithmNames";

// Main Component
// preselectedAlgorithm can be a visualizer key ('twosum') or a Blind 75 /
// Code Analyzer key ('two-sum'); the latter also selects that Blind 75 problem.
// savedSetup ({ algorithm, raw, blind }) is the input last sent to the player;
// it is restored when setup opens on that same algorithm, e.g. after Back.
const AlgorithmVisualizer = ({ onStartVisualization, preselectedAlgorithm, savedSetup }) => {
  const initialAlgorithm = toVisualizerKey(preselectedAlgorithm) || 'bubble';
  const restored = savedSetup?.algorithm === initialAlgorithm ? savedSetup : null;
  const initialValues = restored ? restored.raw : registry[initialAlgorithm].example;
  const [algorithm, setAlgorithm] = useState(initialAlgorithm);
  const [selectedBlind75, setSelectedBlind75] = useState(
    blind75Mapping[preselectedAlgorithm] ? preselectedAlgorithm : (restored?.blind ?? '')
  );
  const [input, setInput] = useState(initialValues.input ?? '');
  const [graphInput, setGraphInput] = useState(initialValues.graph ?? '');
  const [startNode, setStartNode] = useState(initialValues.start ?? '');
  const [targetNode, setTargetNode] = useState(initialValues.target ?? '');
  const [userCode, setUserCode] = useState("");
  const [detected, setDetected] = useState(null);
  const [inputError, setInputError] = useState('');
  const entry = registry[algorithm];

  // Switch algorithm and load its example input, so values from the previous
  // algorithm (e.g. a number list) never leak into one that expects a string.
  // Accepts a visualizer key or a Blind 75 key, and keeps both dropdowns in sync.
  const selectAlgorithm = (anyKey) => {
    const key = toVisualizerKey(anyKey);
    if (!key) return;
    const example = registry[key].example;
    if (blind75Mapping[anyKey]) {
      setSelectedBlind75(anyKey);
    } else if (blind75Mapping[selectedBlind75]?.algo !== key) {
      // The Blind 75 problem shown no longer matches; clear it.
      setSelectedBlind75('');
    }
    setAlgorithm(key);
    setInput(example.input ?? '');
    setTargetNode(example.target ?? '');
    setGraphInput(example.graph ?? '');
    setStartNode(example.start ?? '');
    setInputError('');
  };

  // Follow preselectedAlgorithm (from the Code Analyzer) when it changes.
  const [prevPreselected, setPrevPreselected] = useState(preselectedAlgorithm);
  if (preselectedAlgorithm !== prevPreselected) {
    setPrevPreselected(preselectedAlgorithm);
    if (preselectedAlgorithm) selectAlgorithm(preselectedAlgorithm);
  }

  const handleDetectAlgorithm = () => {
    const result = detectAlgorithm(userCode);
    setDetected(result);

    // Auto-select the detected algorithm. selectAlgorithm maps analyzer keys
    // (e.g. 'two-sum') to visualizer keys through toVisualizerKey.
    if (result.key) {
      selectAlgorithm(result.key);
    }
  };

  // Returns a message describing what's wrong with the current input, or ''
  // if it looks usable. Formats are inferred from the algorithm's example.
  const checkInput = () => {
    const example = entry.example;
    const numberList = /^\s*-?\d+(\s*,\s*-?\d+)*\s*$/;
    const interval = /^\s*-?\d+\s*-\s*-?\d+\s*$/;
    const edge = /^\s*[\w]+\s*-\s*[\w]+\s*(:\s*-?\d+)?\s*$/;

    if (example.input !== undefined) {
      if (!input.trim()) return `Enter an input, e.g. "${example.input}".`;
      if (example.input.includes('|') && !input.includes('|')) {
        return `Separate the parts with "|", e.g. "${example.input}".`;
      }
      if (example.input.includes(',') && numberList.test(example.input) && !numberList.test(input)) {
        return `Use comma-separated whole numbers, e.g. "${example.input}".`;
      }
      if (interval.test(example.input.split('|')[0].split(',')[0])) {
        const segments = input.split('|').flatMap((part) => part.split(','));
        if (!segments.every((s) => interval.test(s))) {
          return `Write intervals as start-end, separated by commas, e.g. "${example.input}".`;
        }
      }
    }
    if (example.target !== undefined) {
      if (!targetNode.trim()) return `Enter a value in the second field, e.g. "${example.target}".`;
      if (/^-?\d+$/.test(example.target) && !/^\s*-?\d+\s*$/.test(targetNode)) {
        return `The second field must be a whole number, e.g. "${example.target}".`;
      }
    }
    if (example.graph !== undefined) {
      if (!graphInput.trim()) return `Enter at least one edge, e.g. "${example.graph}".`;
      if (!graphInput.split(',').every((s) => edge.test(s))) {
        return `Write edges as from-to${algorithm === 'dijkstra' ? ':weight' : ''}, separated by commas, e.g. "${example.graph}".`;
      }
    }
    if (example.start !== undefined) {
      if (!startNode.trim()) return `Enter a value, e.g. "${example.start}".`;
      if (example.graph === undefined && !/^\s*\d+\s*$/.test(startNode)) {
        return `Enter a whole number, e.g. "${example.start}".`;
      }
    }
    if (example.graph !== undefined) {
      const nodes = new Set(graphInput.split(',').flatMap((s) => s.split(':')[0].split('-').map((n) => n.trim())));
      if (!nodes.has(startNode.trim())) {
        return `The start node "${startNode.trim()}" isn't in the graph. Use one of: ${[...nodes].join(', ')}.`;
      }
    }
    return '';
  };

  const handleVisualize = () => {
    const problem = checkInput();
    if (problem) {
      setInputError(problem);
      return;
    }

    const raw = { input, target: targetNode, graph: graphInput, start: startNode };
    let newSteps = [];
    try {
      newSteps = entry.generateSteps(entry.parseInput(raw));
    } catch (err) {
      console.error(err);
      newSteps = [];
    }

    if (newSteps.length === 0) {
      const sample = entry.example.input ?? entry.example.graph ?? entry.example.start;
      setInputError(`Couldn't build a visualization from that input. Try the same format as the example: "${sample}".`);
      return;
    }
    setInputError('');

    onStartVisualization?.({
      algorithm,
      steps: newSteps,
      algorithmName: entry.title,
      // Summary of the input shown at the top of the player.
      inputData: inputTypes[entry.inputType].inputData(raw),
      // What the user entered, so setup can restore it when they come back.
      setup: { algorithm, raw, blind: selectedBlind75 },
    });
  };

  // Value and setter for each raw input field an input type can use.
  const fieldState = {
    input: [input, setInput],
    target: [targetNode, setTargetNode],
    graph: [graphInput, setGraphInput],
    start: [startNode, setStartNode],
  };

  return (
    <div className="visualizer-container">
      <div className="header">
        <h1>Algorithm Visualizer</h1>
        <p className="header-subtitle">Watch algorithms come to life step by step</p>
      </div>

      <div className="content">
        <div className="setup-left">
        <div className="form-group">
          <label className="form-label" htmlFor="algorithm-select">Choose Algorithm</label>
          <select
            id="algorithm-select"
            value={algorithm}
            onChange={(e) => selectAlgorithm(e.target.value)}
            className="input-field"
          >
            {categoryOrder.map((category) => (
              <optgroup key={category} label={category}>
                {Object.entries(registry)
                  .filter(([, summary]) => summary.category === category)
                  .map(([key, summary]) => (
                    <option key={key} value={key}>{summary.title}</option>
                  ))}
              </optgroup>
            ))}
          </select>
        </div>

        {/* Algorithm Summary */}
        <div className="algorithm-summary">
          <h3 className="summary-title">{entry.title}</h3>
          <p className="summary-description">{entry.description}</p>
          <div className="complexity-badges">
            <span className="summary-complexity">{entry.complexity}</span>
          </div>
        </div>

        {/* Blind 75 LeetCode Problems Selector */}
        <div className="blind75-selector">
          <div className="blind75-header">
            <h3 className="blind75-title">🎯 Blind 75 LeetCode Problems</h3>
            <p className="blind75-subtitle">Select a problem to see its visualizer</p>
          </div>

          <select
            id="blind75-select"
            value={selectedBlind75}
            onChange={(e) => {
              const problemKey = e.target.value;
              if (!toVisualizerKey(problemKey)) {
                // Placeholder option, or a problem with no visualizer yet.
                setSelectedBlind75(problemKey);
                return;
              }
              selectAlgorithm(problemKey);
              // Scroll to input section
              setTimeout(() => {
                const inputSection = document.querySelector('.form-group');
                inputSection?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
              }, 100);
            }}
            className="input-field blind75-select"
          >
            <option value="">-- Select a Blind 75 Problem --</option>

            <optgroup label="Array (10 problems)">
              <option value="two-sum">{blind75Marker('two-sum').icon} Two Sum</option>
              <option value="best-time-stock">{blind75Marker('best-time-stock').icon} Best Time to Buy and Sell Stock</option>
              <option value="contains-duplicate">{blind75Marker('contains-duplicate').icon} Contains Duplicate</option>
              <option value="product-except-self">{blind75Marker('product-except-self').icon} Product of Array Except Self</option>
              <option value="maximum-subarray">{blind75Marker('maximum-subarray').icon} Maximum Subarray (Kadane's)</option>
              <option value="maximum-product-subarray">{blind75Marker('maximum-product-subarray').icon} Maximum Product Subarray</option>
              <option value="find-min-rotated">{blind75Marker('find-min-rotated').icon} Find Minimum in Rotated Sorted Array</option>
              <option value="search-rotated">{blind75Marker('search-rotated').icon} Search in Rotated Sorted Array</option>
              <option value="3sum">{blind75Marker('3sum').icon} 3Sum</option>
              <option value="container-most-water">{blind75Marker('container-most-water').icon} Container With Most Water</option>
            </optgroup>

            <optgroup label="Dynamic Programming (11 problems)">
              <option value="climbing-stairs">{blind75Marker('climbing-stairs').icon} Climbing Stairs</option>
              <option value="coin-change">{blind75Marker('coin-change').icon} Coin Change</option>
              <option value="longest-increasing-subsequence">{blind75Marker('longest-increasing-subsequence').icon} Longest Increasing Subsequence</option>
              <option value="longest-common-subsequence">{blind75Marker('longest-common-subsequence').icon} Longest Common Subsequence</option>
              <option value="word-break">{blind75Marker('word-break').icon} Word Break</option>
              <option value="combination-sum-iv">{blind75Marker('combination-sum-iv').icon} Combination Sum IV</option>
              <option value="house-robber">{blind75Marker('house-robber').icon} House Robber</option>
              <option value="house-robber-ii">{blind75Marker('house-robber-ii').icon} House Robber II</option>
              <option value="decode-ways">{blind75Marker('decode-ways').icon} Decode Ways</option>
              <option value="unique-paths">{blind75Marker('unique-paths').icon} Unique Paths</option>
              <option value="jump-game">{blind75Marker('jump-game').icon} Jump Game</option>
            </optgroup>

            <optgroup label="Graph (6 problems)">
              <option value="clone-graph">{blind75Marker('clone-graph').icon} Clone Graph</option>
              <option value="course-schedule">{blind75Marker('course-schedule').icon} Course Schedule</option>
              <option value="pacific-atlantic">{blind75Marker('pacific-atlantic').icon} Pacific Atlantic Water Flow</option>
              <option value="number-of-islands">{blind75Marker('number-of-islands').icon} Number of Islands</option>
              <option value="longest-consecutive">{blind75Marker('longest-consecutive').icon} Longest Consecutive Sequence</option>
              <option value="graph-valid-tree">{blind75Marker('graph-valid-tree').icon} Graph Valid Tree</option>
            </optgroup>

            <optgroup label="Tree (11 problems)">
              <option value="max-depth-tree">{blind75Marker('max-depth-tree').icon} Maximum Depth of Binary Tree</option>
              <option value="same-tree">{blind75Marker('same-tree').icon} Same Tree</option>
              <option value="invert-tree">{blind75Marker('invert-tree').icon} Invert Binary Tree</option>
              <option value="tree-max-path-sum">{blind75Marker('tree-max-path-sum').icon} Binary Tree Maximum Path Sum</option>
              <option value="level-order">{blind75Marker('level-order').icon} Binary Tree Level Order Traversal</option>
              <option value="serialize-tree">{blind75Marker('serialize-tree').icon} Serialize and Deserialize Binary Tree</option>
              <option value="subtree">{blind75Marker('subtree').icon} Subtree of Another Tree</option>
              <option value="construct-tree">{blind75Marker('construct-tree').icon} Construct Binary Tree from Preorder and Inorder</option>
              <option value="validate-bst">{blind75Marker('validate-bst').icon} Validate Binary Search Tree</option>
              <option value="kth-smallest-bst">{blind75Marker('kth-smallest-bst').icon} Kth Smallest Element in BST</option>
              <option value="lca-bst">{blind75Marker('lca-bst').icon} Lowest Common Ancestor of BST</option>
            </optgroup>

            <optgroup label="String (8 problems)">
              <option value="longest-substring">{blind75Marker('longest-substring').icon} Longest Substring Without Repeating Characters</option>
              <option value="longest-repeating">{blind75Marker('longest-repeating').icon} Longest Repeating Character Replacement</option>
              <option value="valid-anagram">{blind75Marker('valid-anagram').icon} Valid Anagram</option>
              <option value="group-anagrams">{blind75Marker('group-anagrams').icon} Group Anagrams</option>
              <option value="valid-parentheses">{blind75Marker('valid-parentheses').icon} Valid Parentheses</option>
              <option value="valid-palindrome">{blind75Marker('valid-palindrome').icon} Valid Palindrome</option>
              <option value="longest-palindrome">{blind75Marker('longest-palindrome').icon} Longest Palindromic Substring</option>
              <option value="palindromic-substrings">{blind75Marker('palindromic-substrings').icon} Palindromic Substrings</option>
            </optgroup>

            <optgroup label="Interval (5 problems)">
              <option value="insert-interval">{blind75Marker('insert-interval').icon} Insert Interval</option>
              <option value="merge-intervals">{blind75Marker('merge-intervals').icon} Merge Intervals</option>
              <option value="non-overlapping-intervals">{blind75Marker('non-overlapping-intervals').icon} Non-overlapping Intervals</option>
              <option value="meeting-rooms">{blind75Marker('meeting-rooms').icon} Meeting Rooms</option>
              <option value="meeting-rooms-ii">{blind75Marker('meeting-rooms-ii').icon} Meeting Rooms II</option>
            </optgroup>

            <optgroup label="Linked List (6 problems)">
              <option value="reverse-list">{blind75Marker('reverse-list').icon} Reverse Linked List</option>
              <option value="detect-cycle">{blind75Marker('detect-cycle').icon} Detect Cycle in Linked List</option>
              <option value="merge-two-lists">{blind75Marker('merge-two-lists').icon} Merge Two Sorted Lists</option>
              <option value="merge-k-lists">{blind75Marker('merge-k-lists').icon} Merge K Sorted Lists</option>
              <option value="remove-nth">{blind75Marker('remove-nth').icon} Remove Nth Node From End</option>
              <option value="reorder-list">{blind75Marker('reorder-list').icon} Reorder List</option>
            </optgroup>
          </select>

          {selectedBlind75 && blind75Mapping[selectedBlind75] && (
            <div className="blind75-status">
              {blind75Mapping[selectedBlind75].available && blind75Mapping[selectedBlind75].exact ? (
                <div className="status-available">
                  <strong>{BLIND75_MARKERS.exact.icon} Visualizer Available!</strong>
                  <p>
                    Using: <strong>{registry[blind75Mapping[selectedBlind75].algo]?.title}</strong>
                    {blind75Mapping[selectedBlind75].note && ` (${blind75Mapping[selectedBlind75].note})`}
                  </p>
                </div>
              ) : blind75Mapping[selectedBlind75].available ? (
                <div className="status-similar">
                  <strong>{BLIND75_MARKERS.similar.icon} Similar Pattern</strong>
                  <p>
                    Using: <strong>{registry[blind75Mapping[selectedBlind75].algo]?.title}</strong>, which shows
                    the technique this problem relies on rather than the problem itself.
                  </p>
                </div>
              ) : (
                <div className="status-unavailable">
                  <strong>📝 Coming Soon!</strong>
                  <p>
                    This visualizer is not yet implemented.
                    {blind75Mapping[selectedBlind75].note && ` Note: ${blind75Mapping[selectedBlind75].note}`}
                  </p>
                </div>
              )}
            </div>
          )}

          <div className="blind75-legend">
            <strong>Legend:</strong>{' '}
            {Object.values(BLIND75_MARKERS)
              .filter((marker) => Object.keys(blind75Mapping).some((key) => blind75Marker(key) === marker))
              .map((marker) => `${marker.icon} ${marker.label}`)
              .join(' | ')}
          </div>
        </div>
        </div>{/* end setup-left */}

        <div className="setup-right">
        {inputTypes[entry.inputType].fields.map((f) => {
          const [value, setValue] = fieldState[f.name];
          return (
            <div className="form-group" key={f.name}>
              <label className="form-label" htmlFor={f.id}>{entry.labels?.[f.name] || f.label}</label>
              <input
                id={f.id}
                type="text"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className="input-field"
                placeholder={`e.g., ${entry.example[f.name]}`}
              />
            </div>
          );
        })}

        <div className="code-detection-section">
          <h3 className="detection-title">
            🔍 Paste Your Code to Detect Algorithm
          </h3>
          <textarea
            value={userCode}
            onChange={(e) => setUserCode(e.target.value)}
            rows={8}
            placeholder="Paste your algorithm code here..."
            className="detection-textarea"
          />
          <button
            onClick={handleDetectAlgorithm}
            className="detect-btn"
          >
            Detect Algorithm
          </button>

          {detected && (
            <div className={`detection-result ${detected.confidence > 60 ? 'result-high' : 'result-low'}`}>
              <div className="detection-result-header">
                <span className="detection-icon">
                  {detected.confidence > 80 ? '✅' : detected.confidence > 60 ? '✓' : '⚠️'}
                </span>
                <strong className="detection-name">{detected.name || 'No confident match'}</strong>
              </div>
              {detected.key && (
                <div className="detection-confidence-row">
                  <strong>Confidence:</strong>
                  <span className={`confidence-badge ${detected.confidence > 80 ? 'conf-high' : detected.confidence > 60 ? 'conf-medium' : 'conf-low'}`}>
                    {detected.confidence}%
                  </span>
                </div>
              )}
              <div className="detection-explanation">{detected.explanation}</div>
              {detected.alternatives.length > 0 && (
                <div className="detection-others">
                  <strong>Other possibilities:</strong>
                  <div className="match-tags">
                    {detected.alternatives.map((match) => (
                      <span key={match.key} className="match-tag">{match.name}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* 👇 THEN THE GENERATE BUTTON */}
        <button onClick={handleVisualize} className="btn-primary">
          Generate Visualization
        </button>
        {inputError && (
          <div className="input-error" role="alert">⚠️ {inputError}</div>
        )}
        </div>{/* end setup-right */}

      </div>
    </div>
  );
};

export default AlgorithmVisualizer;
