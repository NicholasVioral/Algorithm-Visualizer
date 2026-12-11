# Algorithm Visualizer — Complete Project Documentation

*An interactive, step-by-step algorithm visualization tool with in-browser code detection, covering 58 visualizers and the full Blind 75 LeetCode list.*

---

## Table of Contents

1. [What the Project Is](#1-what-the-project-is)
2. [What It Does (Feature Walkthrough)](#2-what-it-does-feature-walkthrough)
3. [Technology Stack](#3-technology-stack)
4. [Architecture & How It Works](#4-architecture--how-it-works)
5. [Frontend File-by-File Breakdown](#5-frontend-file-by-file-breakdown)
6. [Deployment & Hosting](#6-deployment--hosting)
7. [The Algorithm Catalog](#7-the-algorithm-catalog)
8. [The Algorithm Detection System](#8-the-algorithm-detection-system)
9. [How It Was Built — Development Timeline](#9-how-it-was-built--development-timeline)
10. [Running the Project Locally](#10-running-the-project-locally)
11. [Current State & Notable Details](#11-current-state--notable-details)
12. [Project Metrics](#12-project-metrics)

---

## 1. What the Project Is

**Algorithm Visualizer** (branded in-app as **"AlgoViz"**) is a web application that lets you *watch algorithms run one operation at a time*. Instead of reading static pseudocode, you pick an algorithm (or paste your own code), give it input, and step through the execution while the UI shows pointers, comparisons, swaps, data-structure state, and a plain-English explanation at every step.

It has two complementary entry points:

- **Manual Setup** — choose from a categorized dropdown of 58 algorithms (or a Blind 75 problem), supply input (an array, graph edges, a target, a string, etc.), and launch a full visualization.
- **Code Analyzer** — paste a snippet of code; the app detects which algorithm it most likely is with weighted pattern scoring, explains it, and offers a one-click jump straight into the matching visualizer.

The project's stated goal (from its README and the `BLIND_75_MAPPING.md` planning doc) is **full visual coverage of the Blind 75** — the well-known curated list of 75 LeetCode problems used for interview prep — plus the foundational sorting/searching/graph/tree algorithms those problems build on.

It is a **static, frontend-only web app**: a Vite + React single-page app with code detection running entirely in the browser. There is no backend, database, auth, or API key. It is hosted on Vercel at **https://algorithm-visualizer-lac.vercel.app**.

---

## 2. What It Does (Feature Walkthrough)

### The landing page
A polished marketing-style landing screen ("See every step, understand every move") with:
- An animated background of 48 falling particles (a mix of dots and squares) generated once so they don't re-randomize on re-render.
- A spotlight ray and a soft center glow.
- A "How It Works" three-step section: *Choose an Algorithm → Configure Your Input → Watch It Execute*.
- A row of algorithm "chips" (Bubble Sort, Merge Sort, Binary Search, BFS/DFS, Dijkstra's, Two Sum, Sliding Window, etc.).
- Two CTAs: **Explore Algorithms** (→ Manual Setup) and **Try Code Analyzer** (→ Code Analyzer).

### Manual Setup
- An algorithm dropdown built from the algorithm registry and grouped by category: *Sorting, Searching, Graph, Tree, Recursion, Array, Dynamic Programming, String, Interval, Linked List*.
- A **Blind 75** dropdown kept in sync with it. Each problem is marked ✅ when it has its own visualizer, or 🔧 when it opens a related one (e.g. Clone Graph → BFS, Invert Binary Tree → BST Insert).
- Input fields that **adapt to the selected algorithm** (an array, edge list + start node, a target value, two strings, intervals, …). Picking an algorithm loads its example input; coming back from the player keeps what you typed.
- Input is checked before generating, and problems are shown under the **Generate Visualization** button instead of failing silently.
- A small code box that runs the same detector as the Code Analyzer and selects the match.

### The visualization player (full screen)
- **Previous / Play / Next / Reset** controls, a **step slider**, and **0.25x–4x speed** buttons that take effect mid-playback.
- **Keyboard shortcuts:** ←/→ step, Space play/pause, Home/End first/last step.
- A large visual canvas that renders the data structure appropriate to the algorithm: bars for arrays (scaled to fit, with negative values below a zero baseline), nodes/edges for graphs (laid out in BFS levels from the start node, any node labels), a tree for BST problems, a call-stack panel for recursion, a DP table/grid, pointers for two-pointer/sliding-window problems, a stack for parentheses matching, etc.
- A **step explanation** panel describing what just happened in plain English, plus variables, a key insight, and optional step history.
- On short screens the sticky controls collapse into one compact row.

### Code Analyzer
- A code textarea (with a "Load Example" button that drops in a Python bubble-sort sample).
- A **"🔍 Detect Algorithm"** button that runs the detector in `codeAnalyzer.js` directly in the browser (no network call).
- Results panel showing the **detected algorithm** as a badge, a **confidence score** (0–99%), **close alternatives**, an **explanation** (with Big-O time complexity), and a **"Visualize This Algorithm →"** button that opens Manual Setup with that algorithm (and its Blind 75 problem) selected.

### URLs
Hash routes make Back/Forward work and links shareable: `#/` (landing), `#/setup`, `#/analyzer`, and `#/visualize/<key>`. Opening a `#/visualize/<key>` link fresh shows Manual Setup with that algorithm and its example selected.

---

## 3. Technology Stack

### Frontend
| Tool | Version | Role |
|------|---------|------|
| **React** | ^19.2.0 | UI library (uses StrictMode, hooks) |
| **react-dom** | ^19.2.0 | DOM renderer |
| **Vite** | ^7.2.4 | Dev server + build tool |
| **@vitejs/plugin-react** | ^5.1.1 | React fast-refresh / JSX transform |
| **lucide-react** | ^0.562.0 | Icon set (listed as a dependency; the UI currently uses emoji and inline symbols) |
| **ESLint** | ^9.39.1 | Linting, with `eslint-plugin-react-hooks` and `eslint-plugin-react-refresh` |
| **@types/react / @types/react-dom** | ^19.x | Type definitions |

- Module type: ESM (`"type": "module"`).
- No CSS framework — all styling is hand-written CSS (one stylesheet per major component).
- No router library — `App.jsx` parses `location.hash` and listens for `hashchange`.
- No state-management library — local component state only.

### Hosting
- **Vercel** serves the static `vite build` output (framework preset: Vite).
- No server-side code. An Express backend existed earlier but was removed once detection moved into the browser (see the timeline).

---

## 4. Architecture & How It Works

```
┌──────────────────────────────────────────────────────────────────┐
│  Browser (static site on Vercel, or Vite dev server :5173)        │
│                                                                   │
│  App.jsx ── hash route ──┬─ LandingPage.jsx                       │
│                          ├─ AlgorithmVisualizer.jsx (Manual Setup)│
│                          │     reads algorithms/registry.js        │
│                          │     detects with codeAnalyzer.js        │
│                          ├─ CodeExplainer.jsx (Code Analyzer)      │
│                          │     detects with codeAnalyzer.js        │
│                          └─ NewVisualizer.jsx (full-screen player) │
│                                                                   │
│  algorithms/registry.js ── one entry per algorithm ──┐            │
│      title, description, complexity, category,       │            │
│      inputType, example, parseInput, generateSteps   │            │
│  algorithms/<category>.js ── step generators ◄───────┘            │
│  algorithmNames.js ── Blind 75 / analyzer names → registry keys   │
└──────────────────────────────────────────────────────────────────┘
```

### Core design ideas

1. **Step-list model.** Every algorithm is implemented as a *step generator* — a pure function such as `generateBubbleSortSteps(arr)` that runs the algorithm once and records an array of "step" snapshots (the array state, which indices are active, a description string, pointers, etc.). The player then simply indexes through that array forward/backward. This decouples *computing* the algorithm from *rendering* it and makes step-back trivial.

2. **One algorithm registry.** `src/algorithms/registry.js` has one entry per algorithm with its text, category, `inputType`, example input, `parseInput` and `generateSteps`. The setup screen's dropdown, input fields, validation and the player's input summary are all driven from it, so adding an algorithm means adding a generator and one entry. `inputTypes` in the same file describe which fields each kind of input needs.

3. **One detector, used in two places.** `codeAnalyzer.js` scores code against 52 algorithms. Its keys use Blind 75 style names (`two-sum`); `algorithmNames.js` maps those, and the Blind 75 dropdown's keys, onto registry keys (`twosum`) with `toVisualizerKey()`.

4. **Hash routing.** `App.jsx` maps `#/…` routes to views. Steps for the player live in memory; a fresh `#/visualize/<key>` link falls back to Manual Setup with `<key>` selected.

5. **Consistency tests.** `scripts/test-handoff.js` fails if any analyzer key or Blind 75 problem points at a missing registry entry, if an entry is incomplete, or if any entry's example input doesn't produce steps.

---

## 5. Frontend File-by-File Breakdown

| File | Lines | What it does |
|------|------:|--------------|
| `main.jsx` | 10 | React entry point; mounts `<App/>` in StrictMode. |
| `App.jsx` | 121 | Hash router (`#/`, `#/setup`, `#/analyzer`, `#/visualize/<key>`); passes data between the analyzer, setup and player. |
| `LandingPage.jsx` | 156 | Marketing landing page; particle field, hero, "how it works", algorithm chips, CTAs. |
| `AlgorithmVisualizer.jsx` | 426 | Manual Setup screen: grouped dropdown, Blind 75 dropdown, registry-driven input fields, input checks, code box. |
| `NewVisualizer.jsx` | 1,471 | Full-screen player: controls, speed, keyboard shortcuts, step slider, and the rendering for each data-structure type (bar scaling, graph layout, etc.). |
| `CodeExplainer.jsx` | 191 | Code Analyzer tab; runs `detectAlgorithm()` and renders the match, confidence, alternatives and explanation. |
| `codeAnalyzer.js` | 627 | Weighted detector: an `ALGORITHMS` table of 52 entries, each with weighted regex signals; returns `{ key, name, explanation, confidence, alternatives }`. |
| `algorithmNames.js` | 101 | `blind75Mapping` (with `exact` flags), `blind75Marker()`, and `toVisualizerKey()`. |
| `algorithms/registry.js` | 867 | The algorithm registry, input types, parsing helpers and category order. |
| `algorithms/<category>.js` | 5,476 total | 58 step generators across `sorting`, `searching`, `graph`, `tree`, `recursion`, `array`, `dynamicProgramming`, `string`, `interval` and `linkedList`. |
| `App.css` | 136 | App shell + view-toggle styling. |
| `AlgorithmVisualizer.css` | 897 | Manual Setup styling. |
| `NewVisualizer.css` | 2,585 | Player styling (largest stylesheet). |
| `CodeExplainer.css` | 363 | Code Analyzer styling. |
| `LandingPage.css` | 443 | Landing page styling, particle animation keyframes. |
| `index.css` | 0 | Empty (reset slot). |
| `scripts/test-detector.js` | 149 | 11 detection cases for `codeAnalyzer.js`. |
| `scripts/test-handoff.js` | 60 | Registry, analyzer and Blind 75 consistency checks (every example must produce steps). |
| `scripts/test-generators.js` | 39 | Regression tests for specific step generators. |

`npm test` runs all three test scripts.

---

## 6. Deployment & Hosting

- **Host:** Vercel project `algorithm-visualizer`, live at **https://algorithm-visualizer-lac.vercel.app**.
- **Build:** Vercel detects Vite, runs `npm run build`, and serves `dist/`.
- **Deploy manually:** `cd frontend && npx vercel deploy --prod`.
- **Auto-deploy (optional):** connect the GitHub repo in the Vercel dashboard (Settings → Git) with root directory `frontend`, and every push to `master` deploys.
- **Config:** none needed. There are no environment variables or secrets. Hash routing means no rewrite rules are required.

---

## 7. The Algorithm Catalog

The registry has 58 visualizers in 10 categories:

- **Sorting (6):** Bubble, Merge, Quick, Insertion, Selection, Heap Sort
- **Searching (3):** Binary Search, Linear Search, Find Minimum in Rotated Sorted Array
- **Graph (3):** BFS, DFS, Dijkstra's Algorithm
- **Tree (2):** BST Insert, BST Search
- **Recursion (3):** Factorial (call stack), Fibonacci (recursion), Tower of Hanoi
- **Array (11):** Two Sum, Best Time to Buy/Sell Stock, Contains Duplicate, Product of Array Except Self, Maximum Subarray (Kadane's), Maximum Product Subarray, 3Sum, Container With Most Water, Missing Number, Top K Frequent, Longest Consecutive Sequence
- **Dynamic Programming (11):** Fibonacci (DP), Coin Change, House Robber, House Robber II, Longest Increasing Subsequence, Longest Common Subsequence, Word Break, Combination Sum IV, Decode Ways, Unique Paths, Jump Game
- **String (8):** Valid Parentheses, Longest Substring Without Repeating, Longest Repeating Character Replacement, Valid Anagram, Group Anagrams, Valid Palindrome, Longest Palindromic Substring, Palindromic Substrings
- **Interval (5):** Merge Intervals, Insert Interval, Non-overlapping Intervals, Meeting Rooms, Meeting Rooms II
- **Linked List (6):** Reverse Linked List, Detect Cycle, Merge Two Sorted Lists, Merge K Sorted Lists, Remove Nth Node From End, Reorder List

### Blind 75 dropdown
57 problems are listed. **39** open a visualizer for that exact problem (✅). **18** open a related visualizer that shows the technique the problem relies on (🔧):
- *Search in Rotated Sorted Array* → Binary Search; *Climbing Stairs* → Fibonacci (DP)
- *Graph:* Clone Graph, Pacific Atlantic, Number of Islands → BFS; Course Schedule, Graph Valid Tree → DFS
- *Tree:* all 11 tree problems → BST Insert, BST Search or BFS

The marker comes from the `exact` flag on each `blind75Mapping` entry.

### The planning document — `BLIND_75_MAPPING.md`
A 424-line spec that maps **all 75** Blind-75 problems to a status (✅ Full Visualizer / 🔧 Related pattern / 📝 To be implemented), records the pattern each problem uses, and describes *what the user should see* in the visualization. It is the project's roadmap/checklist; its "currently available" counts predate the registry.

---

## 8. The Algorithm Detection System

Detection is heuristic pattern scoring (no machine learning), which makes it instant and offline-capable. There is one detector, `codeAnalyzer.js`, used by both the Code Analyzer tab and the code box on Manual Setup.

**Preprocessing.** Before scoring, `prepare()` splits the code into four views:

- **names**: the functions and classes the code declares (Python `def`, JS `function`/arrow functions, Java/C++ methods), lower-cased with separators removed, so `merge_sort` and `mergeSort` both become `mergesort`.
- **comments**: comment and docstring text. Comments often mention *other* algorithms ("faster than bubble sort"), so they only count weakly.
- **body**: the code with comments removed and syntax normalized across languages (`&&` → `and`, `null`/`nil`/`nullptr` → `None`, `Math.max(` → `max(`, `Infinity`/`INT_MAX`/`float('inf')` → `INF`, `t->left` → `t.left`, ...).
- **inlined**: the body again, with every variable assigned exactly once written in place where it is used, so `r = go(t.right); t.left = r` also reads as `t.left = go(t.right)`. Every signal is checked on both the body and this view.

**Scoring.** Each of 52 algorithms has a `names` pattern and weighted structural `signals`, plus optional `anti` signals. A declared function name matching the algorithm scores 10; the same name only in a comment scores 4. Structural signals match the body and are written to work without naming conventions, e.g. an adjacent-element comparison `a[k] > a[k + 1]` (Bubble Sort), `max(x, run + x)` (Kadane), recursion on both sides of a partition index (Quick Sort), or `.next = prev` where `prev` started as `None` (Reverse Linked List). A signal is either a regex or a function of the prepared code. The highest total wins if it reaches a minimum score; confidence follows a diminishing-returns curve capped at 99%, and the next-best matches are returned as alternatives. Results go through `toVisualizerKey()` to find the matching visualizer.

**Measuring accuracy.** `npm run benchmark` scores the detector on two sets of Python, JavaScript, Java and C++ snippets:

- `scripts/detector-corpus.js` is the tuning set: standard solutions, "blind" solutions with generic names (`solve`, `go`) and no comments, and traps whose comments name the wrong algorithm. `npm test` fails if accuracy here drops below 95%.
- `scripts/detector-holdout.js` holds cases that were written after tuning and are never tuned on, so it gives an honest estimate for unseen code. When a held-out miss is fixed, the case moves to the tuning set and a fresh case replaces it.

| Detector | Tuning set | Held-out set |
|----------|------------------|-------------------|
| Before preprocessing and structural signals | 53.7% (of 108) | 23.3% (of 30) |
| Current | 100% (of 123) | 86.7% (of 45) |

`scripts/test-detector.js` keeps the original regression cases.

---

## 9. How It Was Built — Development Timeline

The project's git history tells a clear, incremental story: ~5 weeks of building (Jan 22 → Feb 21, 2026), a cleanup and deployment pass on Nov 8, 2026, and a fix-and-refactor pass on Nov 10, 2026.

| Date | Commit | What happened |
|------|--------|---------------|
| **Jan 22, 2026** | `dc145db` — *"Algorithm Visualizer"* | **Initial scaffold.** Vite+React frontend and Express backend created from scratch (18 files, ~4,500 lines incl. lock files). First version shipped with `CodeExplainer.jsx`/`.css`, a 42-line `backend.js`, and `.env`. The seed of the code-explainer idea. |
| **Feb 4, 2026** | `b0749eb` — *"Making massive changes"* | **The pivot to a real visualizer.** Introduced `AlgorithmVisualizer.jsx` (+732 lines) and its CSS (+359), reworked `App.jsx`, and *removed* the old `CodeExplainer` files — refocusing from "explain code" to "visualize algorithms." Backend tweaked. |
| **Feb 5, 2026** | `cb2aef8` — *"Added more algorithms"* | Big expansion of `AlgorithmVisualizer.jsx` (+1,035 lines); first real growth of the original `algorithmDetector.jsx`. |
| **Feb 7, 2026** | `ca5813a` — *"Updated algorithm detector"* | Detector overhauled (+462 lines) with richer patterns. |
| **Feb 8, 2026** | `ae0109c` — *"Added better rules for detecting algorithms"* | Detection accuracy pass (+198 lines in detector). |
| **Feb 9, 2026** | `7ed6b06` — *"Added way more algorithms and making detection system better"* | Largest single jump: detector +1,334 lines, visualizer +664, CSS +814. |
| **Feb 10, 2026** | `20bbc64` — *"Made new page for full visualizer"* | **The player is born.** Created `NewVisualizer.jsx` (+271) and `NewVisualizer.css` (+554); visualizer logic grew +960 lines. Split "setup" from "full-screen playback." |
| **Feb 11, 2026** | `310eec0` — *"Added more visualizers from blind 75"* | Authored the **`BLIND_75_MAPPING.md`** roadmap (+423) and a huge Blind-75 build-out: visualizer +1,230, NewVisualizer +862, its CSS +1,541. |
| **Feb 12, 2026** | `fa7a99b` — *"Adding backend and more visualizers"* | Brought back a code-analysis tab (`CodeExplainer.jsx`/`.css`), wrote the project **README** (+160), and added +2,810 lines to the visualizer. Backend reworked toward the analyze endpoint. |
| **Feb 14, 2026** | `e459d90` — *"Changed css"* | Major styling overhaul across all stylesheets. Backend refactored. Added `test-backend.js` and `.claude/settings.local.json`. |
| **Feb 21, 2026** | `30b30ee` — *"Fixed css and added more algorithms"* | Added the **`LandingPage.jsx`/`.css`** marketing page, big visualizer expansion (+1,210), and broad CSS polish. |
| **Nov 8, 2026** | `15c9aa7` — *"Remove Hugging Face integration and untracked .env"* | Removed the committed `backend/.env` (unused Hugging Face key) and unused `node-fetch`; added a root `.gitignore`. |
| **Nov 8, 2026** | `6e402a3`, `e5b29f4` | New weighted detector with confidence + alternatives, detector tests; UI shows confidence and alternatives. |
| **Nov 8, 2026** | `d6fdcc2` and follow-up | **Went frontend-only.** Detector moved into the browser as `codeAnalyzer.js`, the Express backend was deleted, tests moved to `frontend/scripts/`, and the site was deployed to Vercel. |
| **Nov 10, 2026** | `8de2d63` → `f10a103` | Fixed the analyzer → setup handoff crash (Blind 75 vs. visualizer key names), per-algorithm example inputs and input checks, bar scaling with negatives, playback speed, a dropdown built from data, and level-based graph layout with string node ids. |
| **Nov 10, 2026** | `b3c09c4` | Keyboard shortcuts, step slider, hash routing, and analyzer labels changed to "Code Analyzer" / "Detect Algorithm" to reflect pattern scoring. |
| **Nov 10, 2026** | `bc193d8`, `b909af9` | Removed the setup screen's unused built-in player, merged to one detector (deleted `algorithmDetector.jsx`), and cleared all lint errors. |
| **Nov 10, 2026** | `69c8f9d` | **The registry.** Moved the 58 step generators unchanged into `src/algorithms/<category>.js` and drove the whole setup screen from `registry.js`; `AlgorithmVisualizer.jsx` went from 7,434 to ~400 lines. |
| **Nov 10, 2026** | `573c674` and follow-ups | Generator fixes (Maximum Product Subarray text, Dijkstra 0 weights), keeping custom input after Back, 🔧 markers for stand-in Blind 75 visualizers, non-overlapping bar labels, compact controls on short screens, CSS cleanup, and this documentation update. |

**Narrative arc:** the project started as a *code-explainer*, pivoted hard into a *step-by-step algorithm visualizer*, systematically expanded to cover the Blind 75, grew a dedicated full-screen player, folded code detection back in as a secondary feature, got a landing page and a visual polish pass, was simplified into a static site, and was then reorganized around a single algorithm registry.

---

## 10. Running the Project Locally

**Prerequisites:** Node.js 18+ and npm.

```bash
cd frontend
npm install
npm run dev          # → http://localhost:5173
npm test             # detector, registry/handoff and generator tests
npm run lint
npm run build
```

**Using the Code Analyzer:** open the *🔍 Code Analyzer* tab → paste code (or "Load Example") → *🔍 Detect Algorithm* → review the detected algorithm + explanation → *Visualize This Algorithm →*.

**Using Manual Setup:** open *📊 Manual Setup* → pick an algorithm or Blind 75 problem → adjust the example input → *Generate Visualization*.

**Adding an algorithm:** add its generator to `frontend/src/algorithms/<category>.js`, add an entry to `registry.js`, and run `npm test` (it fails if the example doesn't produce steps).

**Troubleshooting:**
- *Port 5173 in use* → `npm run dev -- --port 3000`.

---

## 11. Current State & Notable Details

- **Heuristic detection.** The Code Analyzer is deterministic pattern scoring, so it is instant and works offline. The original Hugging Face integration has been fully removed.
- **Registry-driven.** Algorithm metadata, inputs and step generation live in `src/algorithms/`; the setup screen has no per-algorithm code.
- **One detector.** `codeAnalyzer.js` is the only detector; the older `algorithmDetector.jsx` was removed.
- **Old secret in history.** `backend/.env` (an unused Hugging Face key) was removed from the repo, but it remains in older commits, so the key should be revoked on Hugging Face.
- **Tests, no CI.** `npm test` runs detector, registry/handoff and generator tests, and `npm run lint` is clean; there's no CI pipeline.
- **No router/state lib by design.** Routing is a small hash parser in `App.jsx`; state is local. Lightweight and dependency-free.
- **Blind 75 not 100% exact.** 18 of the 57 listed problems use a related visualizer (🔧), and `BLIND_75_MAPPING.md` lists problems still to implement (backtracking, trie, heap, matrix).
- **`PROJECT_DOCUMENTATION.html`** is an older rendered copy of this document and has not been regenerated.

---

## 12. Project Metrics

- **Source (JSX + JS + CSS in `frontend/src`):** ~13,900 lines.
- **Largest files:** `NewVisualizer.css` (2,585), `NewVisualizer.jsx` (1,471), `algorithms/array.js` (1,294), `algorithms/dynamicProgramming.js` (933), `AlgorithmVisualizer.css` (897), `algorithms/registry.js` (867).
- **Visualizers:** 58 registry entries in 10 categories, each with its own step generator.
- **Detector coverage:** 52 algorithms in `codeAnalyzer.js`.
- **Commits:** 30+, spanning Jan 22 – Nov 10, 2026.
- **License:** ISC.

---

*Document generated from a full read of the repository: source files, `README.md`, `BLIND_75_MAPPING.md`, `package.json` manifests, and the git history. Last updated Nov 10, 2026.*
