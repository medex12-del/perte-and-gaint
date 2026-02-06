import { useEffect } from 'react';
import { useGraphState } from './hooks/useGraphState.js';
import Toolbar from './components/Toolbar.jsx';
import Canvas from './components/Canvas.jsx';
import ResultsTable from './components/ResultsTable.jsx';
import './App.css';

function App() {
  const { state, actions } = useGraphState();
  
  // Handle keyboard events
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (state.selectedNodeId || state.selectedConnectionId) {
          e.preventDefault();
          actions.deleteSelected();
        }
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [state.selectedNodeId, state.selectedConnectionId, actions]);
  
  const hasSelection = state.selectedNodeId !== null || state.selectedConnectionId !== null;
  
  return (
    <div className="app">
      <header className="app-header">
        <h1>PERT Diagram Tool</h1>
        <p>Create and analyze project network diagrams</p>
      </header>
      
      <Toolbar actions={actions} hasSelection={hasSelection} />
      
      <div className="app-content">
        <div className="app-canvas">
          <Canvas state={state} actions={actions} />
        </div>
        <div className="app-results">
          <ResultsTable state={state} />
        </div>
      </div>
    </div>
  );
}

export default App;
