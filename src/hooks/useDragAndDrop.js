import { useState, useCallback, useRef } from 'react';

/**
 * Custom hook for drag and drop functionality
 * @param {Function} onDragEnd - Callback when drag ends with (nodeId, x, y)
 * @returns {Object} Drag handlers and state
 */
export function useDragAndDrop(onDragEnd) {
  const [dragState, setDragState] = useState({
    isDragging: false,
    nodeId: null,
    startX: 0,
    startY: 0,
    currentX: 0,
    currentY: 0,
  });
  
  const svgRef = useRef(null);
  
  /**
   * Get SVG coordinates from mouse event
   */
  const getSVGCoordinates = useCallback((event) => {
    if (!svgRef.current) return { x: 0, y: 0 };
    
    const svg = svgRef.current;
    const pt = svg.createSVGPoint();
    pt.x = event.clientX;
    pt.y = event.clientY;
    
    const svgP = pt.matrixTransform(svg.getScreenCTM().inverse());
    return { x: svgP.x, y: svgP.y };
  }, []);
  
  /**
   * Handle drag start
   */
  const handleDragStart = useCallback((event, nodeId) => {
    const coords = getSVGCoordinates(event);
    
    setDragState({
      isDragging: true,
      nodeId,
      startX: coords.x,
      startY: coords.y,
      currentX: coords.x,
      currentY: coords.y,
    });
  }, [getSVGCoordinates]);
  
  /**
   * Handle drag move
   */
  const handleDrag = useCallback((event) => {
    if (!dragState.isDragging) return;
    
    const coords = getSVGCoordinates(event);
    
    setDragState(prev => ({
      ...prev,
      currentX: coords.x,
      currentY: coords.y,
    }));
  }, [dragState.isDragging, getSVGCoordinates]);
  
  /**
   * Handle drag end
   */
  const handleDragEndInternal = useCallback((event) => {
    if (!dragState.isDragging) return;
    
    const coords = getSVGCoordinates(event);
    
    // Call the callback with final position
    if (onDragEnd && dragState.nodeId) {
      onDragEnd(dragState.nodeId, coords.x, coords.y);
    }
    
    // Reset drag state
    setDragState({
      isDragging: false,
      nodeId: null,
      startX: 0,
      startY: 0,
      currentX: 0,
      currentY: 0,
    });
  }, [dragState.isDragging, dragState.nodeId, getSVGCoordinates, onDragEnd]);
  
  /**
   * Set SVG ref
   */
  const setSVGRef = useCallback((ref) => {
    svgRef.current = ref;
  }, []);
  
  return {
    dragState,
    handleDragStart,
    handleDrag,
    handleDragEnd: handleDragEndInternal,
    setSVGRef,
  };
}
