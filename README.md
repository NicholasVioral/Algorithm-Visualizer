# Algorithm Visualizer with Code Analyzer

An interactive algorithm visualization tool. Visualize algorithms step-by-step, or paste your code and let the analyzer detect which algorithm it is and open the matching visualizer.

**Live site:** https://algorithm-visualizer-lac.vercel.app

## Features

- 📊 **Manual Algorithm Setup**: Choose from 60+ algorithms and visualize them step-by-step
- 🤖 **Code Analyzer**: Paste your code to get the detected algorithm, a confidence score, close alternatives, and a short explanation
- 🎯 **Blind 75 Coverage**: Visualizers for the Blind 75 LeetCode problems
- 📈 **Real-time Visualization**: Watch algorithms execute with detailed insights at each step
- 🎨 **Modern UI**: Responsive design with smooth animations

Everything runs in the browser. There is no backend, database, or API key.

## Getting Started

### Prerequisites

- Node.js 18 or higher
- npm

### Install and run

```bash
git clone https://github.com/NicholasVioral/Algorithm-Visualizer.git
cd Algorithm-Visualizer/frontend
npm install
npm run dev
```

The app starts on **http://localhost:5173** (or another port if 5173 is busy).

### Other commands (run from `frontend/`)

| Command | What it does |
|---------|--------------|
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm test` | Run the detection, benchmark, handoff and generator tests |
| `npm run benchmark` | Score detector accuracy on the tuning and held-out sets (`--verbose` lists misses) |
| `npm run stress` | Run 178 programs, named and anonymized, through the detector, including algorithms it does not support (`--fails`, `--json <path>`) |
| `npm run lint` | Run ESLint |

## Using the App

### Code Analyzer

1. Click the **"🔍 Code Analyzer"** tab
2. Paste your algorithm code (or click **Load Example**)
3. Click **"🔍 Detect Algorithm"**
4. Review the detected algorithm, confidence, alternatives, and explanation
5. Click **"Visualize This Algorithm →"** to open it in the visualizer

The analyzer uses weighted pattern scoring (`frontend/src/codeAnalyzer.js`), not a machine-learning model, so results are instant and work offline.

### Manual Algorithm Selection

1. Click the **"📊 Manual Setup"** tab
2. Select an algorithm from the dropdown
3. Enter input data (arrays, graphs, strings, etc.)
4. Click **"Start Full Visualization"**

## Supported Algorithms

### Sorting
- Bubble Sort, Merge Sort, Quick Sort, Insertion Sort, Selection Sort, Heap Sort

### Search
- Binary Search, Linear Search

### Graph
- BFS, DFS, Dijkstra's Algorithm

### Blind 75 Problems
- Two Sum, Maximum Subarray, Valid Parentheses, Longest Substring, Reverse Linked List
- Merge Intervals, Product Except Self, Contains Duplicate, Best Time to Buy/Sell Stock
- Valid Anagram, Valid Palindrome, Container With Most Water, 3Sum, House Robber
- Longest Increasing Subsequence, Unique Paths, Jump Game, Coin Change, and more

### Data Structures & Patterns
- BST Insert/Search, Recursion (Factorial, Fibonacci, Tower of Hanoi)
- Two Pointers, Sliding Window, Fast & Slow Pointers

## Project Structure

```
Algorithm-Visualizer/
├── frontend/
│   ├── src/
│   │   ├── App.jsx                  # Main app with hash routing (#/setup, #/analyzer, #/visualize/<key>)
│   │   ├── LandingPage.jsx          # Landing page
│   │   ├── AlgorithmVisualizer.jsx  # Manual setup screen
│   │   ├── CodeExplainer.jsx        # Code analyzer tab
│   │   ├── codeAnalyzer.js          # Detector: preprocessing + weighted structural signals (analyzer tab and setup code box)
│   │   ├── algorithmNames.js        # Blind 75 / analyzer names -> visualizer keys
│   │   ├── NewVisualizer.jsx        # Full-screen visualization player
│   │   └── algorithms/
│   │       ├── registry.js          # One entry per algorithm: text, inputs, example, parser, generator
│   │       └── <category>.js        # Step generators (sorting.js, graph.js, ...)
│   ├── scripts/
│   │   ├── test-detector.js         # Detection regression tests (npm test)
│   │   ├── benchmark-detector.js    # Detector accuracy benchmark (npm run benchmark)
│   │   ├── detector-corpus.js       # Benchmark tuning set
│   │   ├── detector-holdout.js      # Benchmark held-out set (never tuned on)
│   │   ├── algorithm-corpus.js      # Stress-test corpus: 178 programs, supported and unsupported
│   │   ├── stress-test.js           # Stress-test runner (npm run stress)
│   │   └── test-handoff.js          # Registry, analyzer and Blind 75 consistency tests (npm test)
│   └── package.json
├── BLIND_75_MAPPING.md              # Blind 75 coverage roadmap
└── README.md
```

### Adding an algorithm

1. Add its step generator to the matching `frontend/src/algorithms/<category>.js`.
2. Add an entry to `frontend/src/algorithms/registry.js` with its title, description, complexity, category, `inputType`, `example`, `parseInput` and `generate`.
3. Run `npm test`. It fails if the example doesn't produce steps, or if a Code Analyzer or Blind 75 name points at something missing.

## Deployment

The site is a static Vite build hosted on Vercel. To deploy from your machine:

```bash
cd frontend
npx vercel deploy --prod
```

## Troubleshooting

### Port 5173 is already in use
- Close other Vite/React dev servers
- Or pick another port: `npm run dev -- --port 3000`

## Contributing

Contributions are welcome:
- Add more algorithm visualizations
- Improve detection rules in `codeAnalyzer.js` (add a case to `scripts/detector-corpus.js` and check `npm run benchmark`)
- Enhance the UI/UX
- Fix bugs or add features

## License

ISC
