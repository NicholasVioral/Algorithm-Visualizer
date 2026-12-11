import { useEffect, useState } from "react";
import LandingPage from "./LandingPage";
import AlgorithmVisualizer from "./AlgorithmVisualizer";
import NewVisualizer from "./NewVisualizer";
import CodeExplainer from "./CodeExplainer";
import { toVisualizerKey } from "./algorithmNames";
import './App.css';

// Hash routes, so Back/Forward work and links can be shared:
//   #/                      landing page
//   #/setup                 manual setup
//   #/analyzer              code analyzer
//   #/visualize/<key>       player for <key>; if there are no steps in memory
//                           (e.g. a pasted link), setup opens with <key> selected
const VIEW_HASHES = {
  landing: '#/',
  setup: '#/setup',
  'ai-explainer': '#/analyzer',
};

function parseHash(hash) {
  const path = hash.replace(/^#\/?/, '');
  if (path === 'setup') return { view: 'setup' };
  if (path === 'analyzer') return { view: 'ai-explainer' };
  const match = path.match(/^visualize\/(.+)$/);
  if (match) return { view: 'visualize', key: decodeURIComponent(match[1]) };
  return { view: 'landing' };
}

function navigate(hash) {
  if (window.location.hash !== hash) window.location.hash = hash;
}

function App() {
  const [route, setRoute] = useState(() => parseHash(window.location.hash));
  const [visualizationData, setVisualizationData] = useState(null);
  // Algorithm the setup screen opens with: from the analyzer, or the one
  // last visualized, so going back to setup keeps it selected.
  const [selectedAlgorithm, setSelectedAlgorithm] = useState('');

  useEffect(() => {
    const onHashChange = () => setRoute(parseHash(window.location.hash));
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const goToView = (view) => navigate(VIEW_HASHES[view] || '#/');

  const handleStartVisualization = (data) => {
    setVisualizationData(data);
    setSelectedAlgorithm(data.algorithm);
    navigate(`#/visualize/${encodeURIComponent(data.algorithm)}`);
  };

  const handleAlgorithmDetected = (detectedKey) => {
    // The analyzer uses Blind 75 style keys (e.g. 'two-sum'). Pass the key
    // through as-is: the setup screen maps it to a visualizer ('twosum') and
    // also selects the matching Blind 75 problem.
    if (!toVisualizerKey(detectedKey)) return;
    setSelectedAlgorithm(detectedKey);
    goToView('setup');
  };

  if (route.view === 'landing') {
    return <LandingPage onNavigate={goToView} />;
  }

  const routeKey = route.view === 'visualize' ? toVisualizerKey(route.key) : null;

  // Only show the player when the steps in memory belong to this URL.
  if (route.view === 'visualize' && visualizationData && visualizationData.algorithm === routeKey) {
    return (
      <NewVisualizer
        data={visualizationData}
        onBack={() => goToView('setup')}
      />
    );
  }

  // A #/visualize/<key> link with no steps in memory opens setup on <key>.
  const currentView = route.view === 'visualize' ? 'setup' : route.view;
  const preselected = route.view === 'visualize' && routeKey ? route.key : selectedAlgorithm;

  return (
    <div className="app-container">
      <div className="view-toggle">
        <button
          className={`toggle-btn ${currentView === 'setup' ? 'active' : ''}`}
          onClick={() => goToView('setup')}
        >
          📊 Manual Setup
        </button>
        <button
          className={`toggle-btn ${currentView === 'ai-explainer' ? 'active' : ''}`}
          onClick={() => goToView('ai-explainer')}
        >
          🔍 Code Analyzer
        </button>
        <button
          className="toggle-btn home-btn"
          onClick={() => goToView('landing')}
        >
          ← Home
        </button>
      </div>

      {currentView === 'setup' && (
        <AlgorithmVisualizer
          onStartVisualization={handleStartVisualization}
          preselectedAlgorithm={preselected}
          savedSetup={visualizationData?.setup}
        />
      )}
      {currentView === 'ai-explainer' && (
        <CodeExplainer onAlgorithmDetected={handleAlgorithmDetected} />
      )}
    </div>
  );
}

export default App;
