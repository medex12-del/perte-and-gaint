import { memo } from 'react';
import './Node.css';

/**
 * Node component - renders a PERT diagram node with two ports and value compartments
 * @param {Object} props
 * @param {Object} props.node - Node data
 * @param {boolean} props.isSelected - Whether node is selected
 * @param {boolean} props.isCritical - Whether node is on critical path
 * @param {boolean} props.isConnectionSource - Whether this node is the source in connection mode
 * @param {boolean} props.connectionModeActive - Whether connection mode is active
 * @param {Function} props.onSelect - Selection handler
 * @param {Function} props.onContextMenu - Context menu handler
 * @param {Function} props.onDragStart - Drag start handler
 * @param {Function} props.onDrag - Drag handler
 * @param {Function} props.onDragEnd - Drag end handler
 */
function Node({
  node,
  isSelected = false,
  isCritical = false,
  isConnectionSource = false,
  connectionModeActive = false,
  onSelect,
  onContextMenu,
  onDragStart,
  onDrag,
  onDragEnd,
}) {
  const width = 100;
  const height = 80;
  const portRadius = 8;
  const strokeWidth = isSelected ? 3 : isCritical ? 2.5 : 2;
  
  // Determine node styling based on state
  let nodeClass = 'node';
  if (isSelected) nodeClass += ' node-selected';
  if (isCritical) nodeClass += ' node-critical';
  if (node.isEnd) nodeClass += ' node-end';
  if (isConnectionSource) nodeClass += ' node-connection-source';
  if (connectionModeActive) nodeClass += ' node-connection-mode';
  
  const handleMouseDown = (e) => {
    e.stopPropagation();
    if (!connectionModeActive) {
      onDragStart?.(e, node.id);
    }
  };
  
  const handleClick = (e) => {
    e.stopPropagation();
    onSelect?.(node.id);
  };
  
  const handleContextMenu = (e) => {
    e.preventDefault();
    e.stopPropagation();
    onContextMenu?.(e, node.id);
  };
  
  return (
    <g
      className={nodeClass}
      transform={`translate(${node.x}, ${node.y})`}
      onMouseDown={handleMouseDown}
      onClick={handleClick}
      onContextMenu={handleContextMenu}
      style={{ cursor: connectionModeActive ? 'pointer' : 'move' }}
      role="button"
      aria-label={`Node ${node.label}, ES: ${node.es}, EF: ${node.ef}${node.isEnd ? ', End Node' : ''}${isCritical ? ', Critical Path' : ''}`}
      tabIndex={0}
    >
      {/* Main node body - rounded rectangle */}
      <rect
        x={-width / 2}
        y={-height / 2}
        width={width}
        height={height}
        rx="10"
        ry="10"
        className="node-body"
        strokeWidth={strokeWidth}
      />
      
      {/* Horizontal divider between top and bottom sections */}
      <line
        x1={-width / 2}
        y1="0"
        x2={width / 2}
        y2="0"
        className="node-divider"
        strokeWidth="2"
      />
      
      {/* Vertical divider in bottom section */}
      <line
        x1="0"
        y1="0"
        x2="0"
        y2={height / 2}
        className="node-divider"
        strokeWidth="2"
      />
      
      {/* Left port (input) */}
      <circle
        cx={-width / 2}
        cy="0"
        r={portRadius}
        className="node-port node-port-left"
        strokeWidth="2"
      />
      
      {/* Right port (output) */}
      <circle
        cx={width / 2}
        cy="0"
        r={portRadius}
        className="node-port node-port-right"
        strokeWidth="2"
      />
      
      {/* Node label (top section) */}
      <text
        x="0"
        y={-height / 4 + 5}
        className="node-text node-label-main"
        textAnchor="middle"
      >
        {node.label}
      </text>
      
      {/* ES value (bottom-left) - Forward pass result */}
      <text
        x={-width / 4}
        y={height / 4 + 5}
        className="node-text node-value"
        textAnchor="middle"
      >
        {node.es}
      </text>
      
      {/* LS value (bottom-right) - Backward pass result */}
      <text
        x={width / 4}
        y={height / 4 + 5}
        className="node-text node-value"
        textAnchor="middle"
      >
        {node.ls}
      </text>
    </g>
  );
}

export default memo(Node);
