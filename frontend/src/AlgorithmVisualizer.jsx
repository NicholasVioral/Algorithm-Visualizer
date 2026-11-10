import React, { useState } from 'react';
import './AlgorithmVisualizer.css';
import { detectAlgorithm } from "./codeAnalyzer";
import { registry, inputTypes, categoryOrder } from "./algorithms/registry";
import { blind75Mapping, toVisualizerKey } from "./algorithmNames";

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
              <option value="two-sum">✅ Two Sum</option>
              <option value="best-time-stock">✅ Best Time to Buy and Sell Stock</option>
              <option value="contains-duplicate">✅ Contains Duplicate</option>
              <option value="product-except-self">✅ Product of Array Except Self</option>
              <option value="maximum-subarray">✅ Maximum Subarray (Kadane's)</option>
              <option value="maximum-product-subarray">✅ Maximum Product Subarray</option>
              <option value="find-min-rotated">✅ Find Minimum in Rotated Sorted Array</option>
              <option value="search-rotated">✅ Search in Rotated Sorted Array</option>
              <option value="3sum">✅ 3Sum</option>
              <option value="container-most-water">✅ Container With Most Water</option>
            </optgroup>

            <optgroup label="Dynamic Programming (11 problems)">
              <option value="climbing-stairs">✅ Climbing Stairs</option>
              <option value="coin-change">✅ Coin Change</option>
              <option value="longest-increasing-subsequence">✅ Longest Increasing Subsequence</option>
              <option value="longest-common-subsequence">✅ Longest Common Subsequence</option>
              <option value="word-break">✅ Word Break</option>
              <option value="combination-sum-iv">📝 Combination Sum IV</option>
              <option value="house-robber">✅ House Robber</option>
              <option value="house-robber-ii">🔧 House Robber II</option>
              <option value="decode-ways">✅ Decode Ways</option>
              <option value="unique-paths">✅ Unique Paths</option>
              <option value="jump-game">✅ Jump Game</option>
            </optgroup>

            <optgroup label="Graph (6 problems)">
              <option value="clone-graph">✅ Clone Graph</option>
              <option value="course-schedule">✅ Course Schedule</option>
              <option value="pacific-atlantic">✅ Pacific Atlantic Water Flow</option>
              <option value="number-of-islands">✅ Number of Islands</option>
              <option value="longest-consecutive">🔧 Longest Consecutive Sequence</option>
              <option value="graph-valid-tree">✅ Graph Valid Tree</option>
            </optgroup>

            <optgroup label="Tree (11 problems)">
              <option value="max-depth-tree">✅ Maximum Depth of Binary Tree</option>
              <option value="same-tree">✅ Same Tree</option>
              <option value="invert-tree">✅ Invert Binary Tree</option>
              <option value="tree-max-path-sum">✅ Binary Tree Maximum Path Sum</option>
              <option value="level-order">✅ Binary Tree Level Order Traversal</option>
              <option value="serialize-tree">✅ Serialize and Deserialize Binary Tree</option>
              <option value="subtree">✅ Subtree of Another Tree</option>
              <option value="construct-tree">✅ Construct Binary Tree from Preorder and Inorder</option>
              <option value="validate-bst">✅ Validate Binary Search Tree</option>
              <option value="kth-smallest-bst">✅ Kth Smallest Element in BST</option>
              <option value="lca-bst">✅ Lowest Common Ancestor of BST</option>
            </optgroup>

            <optgroup label="String (8 problems)">
              <option value="longest-substring">✅ Longest Substring Without Repeating Characters</option>
              <option value="longest-repeating">📝 Longest Repeating Character Replacement</option>
              <option value="valid-anagram">✅ Valid Anagram</option>
              <option value="group-anagrams">✅ Group Anagrams</option>
              <option value="valid-parentheses">✅ Valid Parentheses</option>
              <option value="valid-palindrome">✅ Valid Palindrome</option>
              <option value="longest-palindrome">✅ Longest Palindromic Substring</option>
              <option value="palindromic-substrings">📝 Palindromic Substrings</option>
            </optgroup>

            <optgroup label="Interval (5 problems)">
              <option value="insert-interval">🔧 Insert Interval</option>
              <option value="merge-intervals">✅ Merge Intervals</option>
              <option value="non-overlapping-intervals">✅ Non-overlapping Intervals</option>
              <option value="meeting-rooms">📝 Meeting Rooms</option>
              <option value="meeting-rooms-ii">📝 Meeting Rooms II</option>
            </optgroup>

            <optgroup label="Linked List (6 problems)">
              <option value="reverse-list">✅ Reverse Linked List</option>
              <option value="detect-cycle">✅ Detect Cycle in Linked List</option>
              <option value="merge-two-lists">✅ Merge Two Sorted Lists</option>
              <option value="merge-k-lists">📝 Merge K Sorted Lists</option>
              <option value="remove-nth">📝 Remove Nth Node From End</option>
              <option value="reorder-list">📝 Reorder List</option>
            </optgroup>
          </select>

          {selectedBlind75 && blind75Mapping[selectedBlind75] && (
            <div className="blind75-status">
              {blind75Mapping[selectedBlind75].available ? (
                <div className="status-available">
                  <strong>✅ Visualizer Available!</strong>
                  <p>
                    Using: <strong>{registry[blind75Mapping[selectedBlind75].algo]?.title}</strong>
                    {blind75Mapping[selectedBlind75].note && ` (${blind75Mapping[selectedBlind75].note})`}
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
            <strong>Legend:</strong> ✅ Available | 🔧 Similar Pattern | 📝 To Be Implemented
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
