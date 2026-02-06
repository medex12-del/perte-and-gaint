/**
 * @typedef {import('../types/graph.js').Node} Node
 * @typedef {import('../types/graph.js').Connection} Connection
 * @typedef {import('../types/graph.js').GraphState} GraphState
 */

import { createNode, createConnection, getNextAvailableLabel } from './graphFactory.js';

/**
 * Adds a node to the graph state
 * @param {GraphState} state - Current graph state
 * @param {number} x - X coordinate
 * @param {number} y - Y coordinate
 * @returns {GraphState} Updated graph state
 */
export function addNode(state, x, y) {
  const label = getNextAvailableLabel(state);
  const node = createNode(x, y, label, false);
  
  const newNodes = new Map(state.nodes);
  newNodes.set(node.id, node);
  
  return {
    ...state,
    nodes: newNodes,
  };
}

/**
 * Removes a node from the graph state and all its connections
 * @param {GraphState} state - Current graph state
 * @param {string} nodeId - ID of node to remove
 * @returns {GraphState} Updated graph state
 */
export function removeNode(state, nodeId) {
  if (!state.nodes.has(nodeId)) {
    return state;
  }
  
  const newNodes = new Map(state.nodes);
  newNodes.delete(nodeId);
  
  // Remove all connections involving this node
  const newConnections = state.connections.filter(
    conn => conn.sourceId !== nodeId && conn.targetId !== nodeId
  );
  
  // Handle start node deletion
  let newStartNodeId = state.startNodeId;
  if (state.startNodeId === nodeId && newNodes.size > 0) {
    // Designate the first remaining node as start node
    newStartNodeId = newNodes.keys().next().value;
  } else if (newNodes.size === 0) {
    newStartNodeId = null;
  }
  
  // Handle end node deletion
  let newEndNodeId = state.endNodeId;
  if (state.endNodeId === nodeId) {
    newEndNodeId = null;
  }
  
  // Clear selection if deleted node was selected
  let newSelectedNodeId = state.selectedNodeId;
  if (state.selectedNodeId === nodeId) {
    newSelectedNodeId = null;
  }
  
  return {
    ...state,
    nodes: newNodes,
    connections: newConnections,
    startNodeId: newStartNodeId,
    endNodeId: newEndNodeId,
    selectedNodeId: newSelectedNodeId,
  };
}

/**
 * Adds a connection between two nodes
 * @param {GraphState} state - Current graph state
 * @param {string} sourceId - Source node ID
 * @param {string} targetId - Target node ID
 * @param {number} duration - Connection duration
 * @returns {GraphState} Updated graph state
 */
export function addConnection(state, sourceId, targetId, duration) {
  // Validate nodes exist
  if (!state.nodes.has(sourceId) || !state.nodes.has(targetId)) {
    throw new Error('Source or target node does not exist');
  }
  
  // Prevent self-loops
  if (sourceId === targetId) {
    throw new Error('Cannot connect a node to itself');
  }
  
  // Validate duration is non-negative
  if (duration < 0 || !Number.isFinite(duration)) {
    throw new Error('Duration must be a non-negative number');
  }
  
  // Check for cycles
  if (wouldCreateCycle(state, sourceId, targetId)) {
    throw new Error('Cannot create connection: would create a cycle in the graph');
  }
  
  const connection = createConnection(sourceId, targetId, duration);
  
  return {
    ...state,
    connections: [...state.connections, connection],
  };
}

/**
 * Removes a connection from the graph state
 * @param {GraphState} state - Current graph state
 * @param {string} connectionId - ID of connection to remove
 * @returns {GraphState} Updated graph state
 */
export function removeConnection(state, connectionId) {
  const newConnections = state.connections.filter(conn => conn.id !== connectionId);
  
  // Clear selection if deleted connection was selected
  let newSelectedConnectionId = state.selectedConnectionId;
  if (state.selectedConnectionId === connectionId) {
    newSelectedConnectionId = null;
  }
  
  return {
    ...state,
    connections: newConnections,
    selectedConnectionId: newSelectedConnectionId,
  };
}

/**
 * Checks if adding a connection would create a cycle
 * @param {GraphState} state - Current graph state
 * @param {string} sourceId - Proposed source node ID
 * @param {string} targetId - Proposed target node ID
 * @returns {boolean} True if cycle would be created
 */
export function wouldCreateCycle(state, sourceId, targetId) {
  // Build adjacency list including the proposed edge
  const adjacencyList = new Map();
  
  // Initialize adjacency list for all nodes
  for (const nodeId of state.nodes.keys()) {
    adjacencyList.set(nodeId, []);
  }
  
  // Add existing connections
  for (const conn of state.connections) {
    adjacencyList.get(conn.sourceId).push(conn.targetId);
  }
  
  // Add proposed connection
  adjacencyList.get(sourceId).push(targetId);
  
  // Use DFS to detect cycle
  const visited = new Set();
  const recursionStack = new Set();
  
  function hasCycleDFS(nodeId) {
    visited.add(nodeId);
    recursionStack.add(nodeId);
    
    const neighbors = adjacencyList.get(nodeId) || [];
    for (const neighbor of neighbors) {
      if (!visited.has(neighbor)) {
        if (hasCycleDFS(neighbor)) {
          return true;
        }
      } else if (recursionStack.has(neighbor)) {
        return true;
      }
    }
    
    recursionStack.delete(nodeId);
    return false;
  }
  
  // Check for cycles starting from any node
  for (const nodeId of state.nodes.keys()) {
    if (!visited.has(nodeId)) {
      if (hasCycleDFS(nodeId)) {
        return true;
      }
    }
  }
  
  return false;
}

/**
 * Validates if a duration value is acceptable
 * @param {number} duration - Duration value to validate
 * @returns {boolean} True if valid
 */
export function isValidDuration(duration) {
  return Number.isFinite(duration) && duration >= 0;
}

/**
 * Updates a node's position
 * @param {GraphState} state - Current graph state
 * @param {string} nodeId - ID of node to update
 * @param {number} x - New X coordinate
 * @param {number} y - New Y coordinate
 * @returns {GraphState} Updated graph state
 */
export function updateNodePosition(state, nodeId, x, y) {
  if (!state.nodes.has(nodeId)) {
    return state;
  }
  
  const newNodes = new Map(state.nodes);
  const node = newNodes.get(nodeId);
  newNodes.set(nodeId, { ...node, x, y });
  
  return {
    ...state,
    nodes: newNodes,
  };
}

/**
 * Sets the end node designation
 * @param {GraphState} state - Current graph state
 * @param {string} nodeId - ID of node to set as end node
 * @returns {GraphState} Updated graph state
 */
export function setEndNode(state, nodeId) {
  if (!state.nodes.has(nodeId)) {
    return state;
  }
  
  const newNodes = new Map(state.nodes);
  
  // Clear previous end node
  if (state.endNodeId) {
    const prevEndNode = newNodes.get(state.endNodeId);
    if (prevEndNode) {
      newNodes.set(state.endNodeId, { ...prevEndNode, isEnd: false });
    }
  }
  
  // Set new end node
  const node = newNodes.get(nodeId);
  newNodes.set(nodeId, { ...node, isEnd: true });
  
  return {
    ...state,
    nodes: newNodes,
    endNodeId: nodeId,
  };
}

/**
 * Updates a connection's duration
 * @param {GraphState} state - Current graph state
 * @param {string} connectionId - ID of connection to update
 * @param {number} duration - New duration value
 * @returns {GraphState} Updated graph state
 */
export function updateConnectionDuration(state, connectionId, duration) {
  if (!isValidDuration(duration)) {
    throw new Error('Duration must be a non-negative number');
  }
  
  const newConnections = state.connections.map(conn =>
    conn.id === connectionId ? { ...conn, duration } : conn
  );
  
  return {
    ...state,
    connections: newConnections,
  };
}
