/**
 * @typedef {import('../types/graph.js').Node} Node
 * @typedef {import('../types/graph.js').Connection} Connection
 * @typedef {import('../types/graph.js').GraphState} GraphState
 */

/**
 * Generates a unique ID for connections
 * @returns {string} Unique identifier
 */
export function generateId() {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Generates a letter-based node label (A, B, C, ..., Z, AA, AB, ...)
 * @param {number} index - Node index (0-based)
 * @returns {string} Letter label
 */
export function generateNodeLabel(index) {
  if (index === 0) return 'Start';
  
  let label = '';
  let num = index;
  
  while (num > 0) {
    const remainder = (num - 1) % 26;
    label = String.fromCharCode(65 + remainder) + label;
    num = Math.floor((num - 1) / 26);
  }
  
  return label;
}

/**
 * Finds the next available node label by checking for gaps
 * @param {GraphState} state - Current graph state
 * @returns {string} Next available label
 */
export function getNextAvailableLabel(state) {
  // Get all existing labels (excluding 'Start')
  const existingLabels = new Set();
  for (const node of state.nodes.values()) {
    if (node.label !== 'Start') {
      existingLabels.add(node.label);
    }
  }
  
  // Find the first missing label
  let index = 1;
  while (true) {
    const label = generateNodeLabel(index);
    if (!existingLabels.has(label)) {
      return label;
    }
    index++;
    // Safety limit to prevent infinite loop
    if (index > 1000) break;
  }
  
  // Fallback
  return generateNodeLabel(index);
}

/**
 * Creates a new node with default values
 * @param {number} x - X coordinate
 * @param {number} y - Y coordinate
 * @param {string} label - Node label (e.g., 'Start', 'A', 'B')
 * @param {boolean} [isStart=false] - Whether this is the start node
 * @returns {Node} New node object
 */
export function createNode(x, y, label, isStart = false) {
  return {
    id: generateId(),
    label,
    x,
    y,
    es: 0,
    ef: 0,
    ls: 0,
    lf: 0,
    isStart,
    isEnd: false,
  };
}

/**
 * Creates a new connection between two nodes
 * @param {string} sourceId - Source node ID
 * @param {string} targetId - Target node ID
 * @param {number} duration - Connection duration
 * @returns {Connection} New connection object
 */
export function createConnection(sourceId, targetId, duration) {
  return {
    id: generateId(),
    sourceId,
    targetId,
    duration,
  };
}

/**
 * Creates an initial graph state with a Start node
 * @returns {GraphState} Initial graph state with Start node
 */
export function createInitialGraphState() {
  const startNode = createNode(300, 300, 'Start', true);
  const nodes = new Map();
  nodes.set(startNode.id, startNode);
  
  return {
    nodes,
    connections: [],
    selectedNodeId: null,
    selectedConnectionId: null,
    startNodeId: startNode.id,
    endNodeId: null,
  };
}
