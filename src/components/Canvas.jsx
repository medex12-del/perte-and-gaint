import { useRef, useEffect, useState } from 'react';
import Node from './Node.jsx';
import Connection from './Connection.jsx';
import { useDragAndDrop } from '../hooks/useDragAndDrop.js';
import { calculatePERTMetrics } from '../algorithms/pertCalculations.js';
import './Canvas.css';

/**
 * Canvas component - main drawing area for PERT diagram
 * @param {Object} props
 * @param {Object} props.state - Graph state
 * @param {Object} props.actions - Graph actions
 */
function Canvas({ state, actions }) {
  const svgRef = useRef(null);
  const [contextMenu, setContextMenu] = useState(null);
  const [connectionMode, setConnectionMode] = useState({
    active: false,
    sourceId: null,
  });
  const [panState, setPanState] = useState({
    isPanning: false,
    startX: 0,
    startY: 0,
    viewBox: { x: 0, y: 0, width: 2000, height: 1500 },
  });
  
  const { dragState, handleDragStart, handleDrag, handleDragEnd, setSVGRef } = useDragAndDrop(
    (nodeId, x, y) => {
      actions.updateNodePosition(nodeId, x, y);
      actions.recalculateMetrics();
    }
  );
  
  // Set SVG ref for drag and drop
  useEffect(() => {
    if (svgRef.current) {
      setSVGRef(svgRef.current);
    }
  }, [setSVGRef]);
  
  // Calculate critical path
  const metrics = calculatePERTMetrics(state);
  const criticalNodeIds = new Set(
    metrics.filter(m => m.isCritical).map(m => m.nodeId)
  );
  
  // Determine critical connections
  const criticalConnectionIds = new Set();
  for (const conn of state.connections) {
    if (criticalNodeIds.has(conn.sourceId) && criticalNodeIds.has(conn.targetId)) {
      criticalConnectionIds.add(conn.id);
    }
  }
  
  const handleCanvasClick = (e) => {
    if (e.target === svgRef.current || e.target.classList.contains('canvas-background')) {
      actions.clearSelection();
      setContextMenu(null);
    }
  };
  
  const handleNodeSelect = (nodeId) => {
    if (connectionMode.active) {
      if (connectionMode.sourceId === null) {
        // First node selected - set as source
        setConnectionMode({ active: true, sourceId: nodeId });
        actions.selectNode(nodeId);
      } else if (connectionMode.sourceId !== nodeId) {
        // Second node selected - prompt for duration and create connection
        const sourceNode = state.nodes.get(connectionMode.sourceId);
        const targetNode = state.nodes.get(nodeId);
        
        const duration = prompt(
          `Create connection from ${sourceNode.label} to ${targetNode.label}\n\nEnter duration:`,
          '5'
        );
        
        if (duration !== null && duration.trim() !== '') {
          const durationNum = parseFloat(duration);
          if (!isNaN(durationNum) && durationNum >= 0) {
            actions.addConnection(connectionMode.sourceId, nodeId, durationNum);
            setConnectionMode({ active: false, sourceId: null });
            actions.clearSelection();
          } else {
            alert('Invalid duration. Please enter a non-negative number.');
          }
        } else {
          // User cancelled - stay in connection mode with same source
          // Do nothing, keep the source selected
        }
      } else {
        // Same node clicked - deselect source
        setConnectionMode({ active: true, sourceId: null });
        actions.clearSelection();
      }
    } else {
      actions.selectNode(nodeId);
      setContextMenu(null);
    }
  };
  
  const handleNodeContextMenu = (e, nodeId) => {
    setContextMenu({
      x: e.clientX,
      y: e.clientY,
      nodeId,
    });
  };
  
  const handleSetEndNode = () => {
    if (contextMenu?.nodeId) {
      actions.setEndNode(contextMenu.nodeId);
    }
    setContextMenu(null);
  };
  
  const handleConnectionSelect = (connectionId) => {
    if (!connectionMode.active) {
      actions.selectConnection(connectionId);
      setContextMenu(null);
    }
  };
  
  const handleConnectionClick = (e, connectionId) => {
    if (!connectionMode.active) {
      const connection = state.connections.find(c => c.id === connectionId);
      if (connection) {
        const newDuration = prompt('Enter new duration:', connection.duration.toString());
        if (newDuration !== null) {
          const durationNum = parseFloat(newDuration);
          if (!isNaN(durationNum) && durationNum >= 0) {
            actions.updateConnectionDuration(connectionId, durationNum);
          } else {
            alert('Invalid duration. Please enter a non-negative number.');
          }
        }
      }
    }
  };
  
  const toggleConnectionMode = () => {
    setConnectionMode(prev => ({
      active: !prev.active,
      sourceId: null,
    }));
    actions.clearSelection();
  };
  
  // Pan handlers
  const handlePanStart = (e) => {
    if (e.button === 1) { // Middle mouse button
      e.preventDefault();
      setPanState(prev => ({
        ...prev,
        isPanning: true,
        startX: e.clientX,
        startY: e.clientY,
      }));
    }
  };
  
  const handlePanMove = (e) => {
    if (panState.isPanning) {
      e.preventDefault();
      const dx = (e.clientX - panState.startX) * 2;
      const dy = (e.clientY - panState.startY) * 2;
      
      setPanState(prev => ({
        ...prev,
        viewBox: {
          ...prev.viewBox,
          x: prev.viewBox.x - dx,
          y: prev.viewBox.y - dy,
        },
        startX: e.clientX,
        startY: e.clientY,
      }));
    }
  };
  
  const handlePanEnd = () => {
    setPanState(prev => ({
      ...prev,
      isPanning: false,
    }));
  };
  
  // Zoom handler
  const handleWheel = (e) => {
    e.preventDefault();
    
    const svg = svgRef.current;
    if (!svg) return;
    
    // Get mouse position relative to SVG
    const rect = svg.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    
    // Convert mouse position to SVG coordinates
    const svgX = panState.viewBox.x + (mouseX / rect.width) * panState.viewBox.width;
    const svgY = panState.viewBox.y + (mouseY / rect.height) * panState.viewBox.height;
    
    // Zoom factor
    const zoomFactor = e.deltaY > 0 ? 1.1 : 0.9;
    
    // Calculate new viewBox dimensions
    const newWidth = panState.viewBox.width * zoomFactor;
    const newHeight = panState.viewBox.height * zoomFactor;
    
    // Adjust position to zoom towards mouse cursor
    const newX = svgX - (mouseX / rect.width) * newWidth;
    const newY = svgY - (mouseY / rect.height) * newHeight;
    
    // Limit zoom levels
    const minZoom = 500;
    const maxZoom = 10000;
    
    if (newWidth >= minZoom && newWidth <= maxZoom) {
      setPanState(prev => ({
        ...prev,
        viewBox: {
          x: newX,
          y: newY,
          width: newWidth,
          height: newHeight,
        },
      }));
    }
  };
  
  return (
    <div className="canvas-container">
      <div className="canvas-toolbar">
        <button
          className={`toolbar-btn ${connectionMode.active ? 'active' : ''}`}
          onClick={toggleConnectionMode}
          title="Click to enter connection mode, then click two nodes to connect them"
        >
          🔗 {connectionMode.active ? 'Cancel Connection' : 'Connect Nodes'}
        </button>
        {connectionMode.active && !connectionMode.sourceId && (
          <span className="connection-hint">
            ➊ Click on the first node (source)
          </span>
        )}
        {connectionMode.active && connectionMode.sourceId && (
          <span className="connection-hint connection-hint-active">
            ➋ Click on the second node (target) to create connection
          </span>
        )}
      </div>
      
      <svg
        ref={svgRef}
        className="canvas-svg"
        viewBox={`${panState.viewBox.x} ${panState.viewBox.y} ${panState.viewBox.width} ${panState.viewBox.height}`}
        onClick={handleCanvasClick}
        onMouseDown={handlePanStart}
        onMouseMove={panState.isPanning ? handlePanMove : (dragState.isDragging ? handleDrag : undefined)}
        onMouseUp={panState.isPanning ? handlePanEnd : (dragState.isDragging ? handleDragEnd : undefined)}
        onWheel={handleWheel}
        style={{ cursor: panState.isPanning ? 'grabbing' : 'default' }}
      >
        <rect
          className="canvas-background"
          x={panState.viewBox.x}
          y={panState.viewBox.y}
          width={panState.viewBox.width}
          height={panState.viewBox.height}
          fill="#f5f5f5"
        />
        
        {/* Render connections */}
        {state.connections.map(connection => {
          const sourceNode = state.nodes.get(connection.sourceId);
          const targetNode = state.nodes.get(connection.targetId);
          
          return (
            <Connection
              key={connection.id}
              connection={connection}
              sourceNode={sourceNode}
              targetNode={targetNode}
              isSelected={state.selectedConnectionId === connection.id}
              isCritical={criticalConnectionIds.has(connection.id)}
              onSelect={handleConnectionSelect}
              onClick={handleConnectionClick}
            />
          );
        })}
        
        {/* Render nodes */}
        {Array.from(state.nodes.values()).map(node => (
          <Node
            key={node.id}
            node={node}
            isSelected={state.selectedNodeId === node.id}
            isCritical={criticalNodeIds.has(node.id)}
            isConnectionSource={connectionMode.sourceId === node.id}
            connectionModeActive={connectionMode.active}
            onSelect={handleNodeSelect}
            onContextMenu={handleNodeContextMenu}
            onDragStart={handleDragStart}
          />
        ))}
      </svg>
      
      {/* Context menu */}
      {contextMenu && (
        <div
          className="context-menu"
          style={{ left: contextMenu.x, top: contextMenu.y }}
        >
          <button onClick={handleSetEndNode}>Set as End Node</button>
        </div>
      )}
    </div>
  );
}

export default Canvas;
