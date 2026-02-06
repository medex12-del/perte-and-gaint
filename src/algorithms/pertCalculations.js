/**
 * @typedef {import('../types/graph.js').Node} Node
 * @typedef {import('../types/graph.js').Connection} Connection
 * @typedef {import('../types/graph.js').GraphState} GraphState
 * @typedef {import('../types/graph.js').PERTMetrics} PERTMetrics
 */

/**
 * Performs topological sort on the graph
 * @param {GraphState} state - Graph state
 * @returns {string[]} Array of node IDs in topological order
 */
export function topologicalSort(state) {
  const adjacencyList = new Map();
  const inDegree = new Map();
  
  // Initialize
  for (const nodeId of state.nodes.keys()) {
    adjacencyList.set(nodeId, []);
    inDegree.set(nodeId, 0);
  }
  
  // Build adjacency list and in-degree map
  for (const conn of state.connections) {
    adjacencyList.get(conn.sourceId).push(conn.targetId);
    inDegree.set(conn.targetId, inDegree.get(conn.targetId) + 1);
  }
  
  // Find nodes with no incoming edges
  const queue = [];
  for (const [nodeId, degree] of inDegree.entries()) {
    if (degree === 0) {
      queue.push(nodeId);
    }
  }
  
  const sorted = [];
  while (queue.length > 0) {
    const nodeId = queue.shift();
    sorted.push(nodeId);
    
    const neighbors = adjacencyList.get(nodeId);
    for (const neighbor of neighbors) {
      inDegree.set(neighbor, inDegree.get(neighbor) - 1);
      if (inDegree.get(neighbor) === 0) {
        queue.push(neighbor);
      }
    }
  }
  
  return sorted;
}

/**
 * Calculates ES and EF for all nodes using forward pass
 * @param {GraphState} state - Graph state
 * @returns {Map<string, {es: number, ef: number}>} ES and EF values for each node
 */
export function forwardPass(state) {
  const result = new Map();
  const sortedNodes = topologicalSort(state);
  
  // Initialize all nodes
  for (const nodeId of state.nodes.keys()) {
    result.set(nodeId, { es: 0, ef: 0 });
  }
  
  // Build incoming connections map
  const incomingConnections = new Map();
  for (const nodeId of state.nodes.keys()) {
    incomingConnections.set(nodeId, []);
  }
  for (const conn of state.connections) {
    incomingConnections.get(conn.targetId).push(conn);
  }
  
  // Calculate ES and EF for each node in topological order
  for (const nodeId of sortedNodes) {
    const incoming = incomingConnections.get(nodeId);
    
    if (incoming.length === 0) {
      // Start node: ES = 0
      result.set(nodeId, { es: 0, ef: 0 });
    } else {
      // ES = max(EF of predecessors)
      let maxEF = 0;
      for (const conn of incoming) {
        const predecessorEF = result.get(conn.sourceId).ef;
        const arrivalTime = predecessorEF + conn.duration;
        maxEF = Math.max(maxEF, arrivalTime);
      }
      
      // EF = ES (since task duration is on edges, not nodes)
      result.set(nodeId, { es: maxEF, ef: maxEF });
    }
  }
  
  return result;
}

/**
 * Calculates LS and LF for all nodes using backward pass
 * @param {GraphState} state - Graph state
 * @param {Map<string, {es: number, ef: number}>} forwardPassResults - Results from forward pass
 * @returns {Map<string, {ls: number, lf: number}>} LS and LF values for each node
 */
export function backwardPass(state, forwardPassResults) {
  const result = new Map();
  const sortedNodes = topologicalSort(state);
  
  // Initialize all nodes
  for (const nodeId of state.nodes.keys()) {
    result.set(nodeId, { ls: 0, lf: 0 });
  }
  
  // If no end node is set, we can't perform backward pass
  if (!state.endNodeId) {
    return result;
  }
  
  // Build outgoing connections map
  const outgoingConnections = new Map();
  for (const nodeId of state.nodes.keys()) {
    outgoingConnections.set(nodeId, []);
  }
  for (const conn of state.connections) {
    outgoingConnections.get(conn.sourceId).push(conn);
  }
  
  // Set end node LF = EF
  const endNodeEF = forwardPassResults.get(state.endNodeId).ef;
  result.set(state.endNodeId, { ls: endNodeEF, lf: endNodeEF });
  
  // Calculate LS and LF for each node in reverse topological order
  for (let i = sortedNodes.length - 1; i >= 0; i--) {
    const nodeId = sortedNodes[i];
    const outgoing = outgoingConnections.get(nodeId);
    
    if (nodeId === state.endNodeId) {
      // Already set above
      continue;
    }
    
    if (outgoing.length === 0) {
      // No successors - use end node's values if this isn't the end node
      const nodeEF = forwardPassResults.get(nodeId).ef;
      result.set(nodeId, { ls: nodeEF, lf: nodeEF });
    } else {
      // LF = min(LS of successors - duration)
      let minLS = Infinity;
      for (const conn of outgoing) {
        const successorLS = result.get(conn.targetId).ls;
        const latestStart = successorLS - conn.duration;
        minLS = Math.min(minLS, latestStart);
      }
      
      // LS = LF (since task duration is on edges, not nodes)
      result.set(nodeId, { ls: minLS, lf: minLS });
    }
  }
  
  return result;
}

/**
 * Calculates slack time for a node
 * @param {number} lf - Latest Finish time
 * @param {number} ef - Earliest Finish time
 * @returns {number} Slack time
 */
export function calculateSlack(lf, ef) {
  return lf - ef;
}

/**
 * Identifies nodes on the critical path (zero slack)
 * @param {GraphState} state - Graph state
 * @param {Map<string, {es: number, ef: number}>} forwardPassResults - Forward pass results
 * @param {Map<string, {ls: number, lf: number}>} backwardPassResults - Backward pass results
 * @returns {Set<string>} Set of node IDs on critical path
 */
export function identifyCriticalPath(state, forwardPassResults, backwardPassResults) {
  const criticalNodes = new Set();
  
  for (const nodeId of state.nodes.keys()) {
    const ef = forwardPassResults.get(nodeId).ef;
    const lf = backwardPassResults.get(nodeId).lf;
    const slack = calculateSlack(lf, ef);
    
    if (Math.abs(slack) < 0.0001) { // Use small epsilon for floating point comparison
      criticalNodes.add(nodeId);
    }
  }
  
  return criticalNodes;
}

/**
 * Calculates all PERT metrics for the graph
 * @param {GraphState} state - Graph state
 * @returns {PERTMetrics[]} Array of PERT metrics for each node
 */
export function calculatePERTMetrics(state) {
  if (state.nodes.size === 0) {
    return [];
  }
  
  const forwardResults = forwardPass(state);
  const backwardResults = backwardPass(state, forwardResults);
  const criticalNodes = identifyCriticalPath(state, forwardResults, backwardResults);
  
  const metrics = [];
  for (const [nodeId, node] of state.nodes.entries()) {
    const { es, ef } = forwardResults.get(nodeId);
    const { ls, lf } = backwardResults.get(nodeId);
    const slack = calculateSlack(lf, ef);
    
    metrics.push({
      nodeId,
      es,
      ef,
      ls,
      lf,
      slack,
      isCritical: criticalNodes.has(nodeId),
    });
  }
  
  return metrics;
}

/**
 * Updates graph state with calculated PERT metrics
 * @param {GraphState} state - Graph state
 * @returns {GraphState} Updated graph state with metrics
 */
export function updateGraphWithMetrics(state) {
  const metrics = calculatePERTMetrics(state);
  const newNodes = new Map(state.nodes);
  
  for (const metric of metrics) {
    const node = newNodes.get(metric.nodeId);
    if (node) {
      newNodes.set(metric.nodeId, {
        ...node,
        es: metric.es,
        ef: metric.ef,
        ls: metric.ls,
        lf: metric.lf,
      });
    }
  }
  
  return {
    ...state,
    nodes: newNodes,
  };
}
