import { memo } from 'react';
import './Connection.css';

/**
 * Connection component - renders a directed edge with duration label
 * @param {Object} props
 * @param {Object} props.connection - Connection data
 * @param {Object} props.sourceNode - Source node
 * @param {Object} props.targetNode - Target node
 * @param {boolean} props.isSelected - Whether connection is selected
 * @param {boolean} props.isCritical - Whether connection is on critical path
 * @param {Function} props.onSelect - Selection handler
 * @param {Function} props.onClick - Click handler for editing
 */
function Connection({
  connection,
  sourceNode,
  targetNode,
  isSelected = false,
  isCritical = false,
  onSelect,
  onClick,
}) {
  if (!sourceNode || !targetNode) {
    return null;
  }
  
  // Node dimensions
  const nodeWidth = 100;
  const portRadius = 8;
  
  // Calculate connection from right port of source to left port of target
  const startX = sourceNode.x + nodeWidth / 2;
  const startY = sourceNode.y;
  const endX = targetNode.x - nodeWidth / 2;
  const endY = targetNode.y;
  
  // Arrow head size
  const arrowSize = 10;
  const arrowAngle = Math.PI / 6; // 30 degrees
  
  // Calculate arrow direction
  const dx = endX - startX;
  const dy = endY - startY;
  const angle = Math.atan2(dy, dx);
  
  // Arrow head points (before the port)
  const arrowEndX = endX - portRadius * Math.cos(angle);
  const arrowEndY = endY - portRadius * Math.sin(angle);
  const arrowPoint1X = arrowEndX - arrowSize * Math.cos(angle - arrowAngle);
  const arrowPoint1Y = arrowEndY - arrowSize * Math.sin(angle - arrowAngle);
  const arrowPoint2X = arrowEndX - arrowSize * Math.cos(angle + arrowAngle);
  const arrowPoint2Y = arrowEndY - arrowSize * Math.sin(angle + arrowAngle);
  
  // Label position (midpoint)
  const labelX = (startX + endX) / 2;
  const labelY = (startY + endY) / 2;
  
  // Determine connection styling
  let connectionClass = 'connection';
  if (isSelected) connectionClass += ' connection-selected';
  if (isCritical) connectionClass += ' connection-critical';
  
  const strokeWidth = isSelected ? 3 : isCritical ? 2.5 : 2;
  
  const handleClick = (e) => {
    e.stopPropagation();
    onSelect?.(connection.id);
    onClick?.(e, connection.id);
  };
  
  return (
    <g className={connectionClass} onClick={handleClick} role="button" aria-label={`Connection from ${sourceNode.label} to ${targetNode.label}, duration: ${connection.duration}${isCritical ? ', Critical Path' : ''}`} tabIndex={0}>
      {/* Main line */}
      <line
        x1={startX + portRadius}
        y1={startY}
        x2={arrowEndX}
        y2={arrowEndY}
        className="connection-line"
        strokeWidth={strokeWidth}
      />
      
      {/* Arrow head */}
      <polygon
        points={`${arrowEndX},${arrowEndY} ${arrowPoint1X},${arrowPoint1Y} ${arrowPoint2X},${arrowPoint2Y}`}
        className="connection-arrow"
      />
      
      {/* Duration label background */}
      <rect
        x={labelX - 20}
        y={labelY - 12}
        width="40"
        height="24"
        className="connection-label-bg"
        rx="4"
      />
      
      {/* Duration label */}
      <text
        x={labelX}
        y={labelY + 5}
        className="connection-text"
        textAnchor="middle"
      >
        {connection.duration}
      </text>
    </g>
  );
}

export default memo(Connection);
