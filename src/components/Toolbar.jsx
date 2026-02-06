import './Toolbar.css';

/**
 * Toolbar component - provides action buttons for graph manipulation
 * @param {Object} props
 * @param {Object} props.actions - Graph actions
 * @param {boolean} props.hasSelection - Whether something is selected
 */
function Toolbar({ actions, hasSelection }) {
  const handleAddNode = () => {
    // Add node at a random position in the center area
    const x = 200 + Math.random() * 400;
    const y = 200 + Math.random() * 300;
    actions.addNode(x, y);
  };
  
  const handleDelete = () => {
    if (hasSelection) {
      actions.deleteSelected();
    }
  };
  
  const handleClearAll = () => {
    actions.clearAll();
  };
  
  return (
    <div className="toolbar">
      <button
        className="toolbar-button toolbar-button-primary"
        onClick={handleAddNode}
        title="Add a new node to the canvas"
        aria-label="Add a new node to the canvas"
      >
        ➕ Add Node
      </button>
      
      <button
        className="toolbar-button toolbar-button-danger"
        onClick={handleDelete}
        disabled={!hasSelection}
        title="Delete selected node or connection"
        aria-label="Delete selected node or connection"
      >
        🗑️ Delete
      </button>
      
      <button
        className="toolbar-button toolbar-button-warning"
        onClick={handleClearAll}
        title="Clear all nodes and connections"
        aria-label="Clear all nodes and connections"
      >
        🔄 Clear All
      </button>
      
      <div className="toolbar-info" role="status" aria-live="polite">
        <span className="toolbar-hint">
          💡 Right-click a node to set it as the end node
        </span>
      </div>
    </div>
  );
}

export default Toolbar;
