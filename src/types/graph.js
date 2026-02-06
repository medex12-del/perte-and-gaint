/**
 * @typedef {Object} Node
 * @property {string} id - Unique identifier for the node
 * @property {string} label - Display label (Start, A, B, C, etc.)
 * @property {number} x - X coordinate on canvas
 * @property {number} y - Y coordinate on canvas
 * @property {number} es - Earliest Start time
 * @property {number} ef - Earliest Finish time
 * @property {number} ls - Latest Start time
 * @property {number} lf - Latest Finish time
 * @property {boolean} isStart - Whether this is the start node
 * @property {boolean} isEnd - Whether this is the end node
 */

/**
 * @typedef {Object} Connection
 * @property {string} id - Unique identifier for the connection
 * @property {string} sourceId - ID of the source node
 * @property {string} targetId - ID of the target node
 * @property {number} duration - Duration/weight of the connection
 */

/**
 * @typedef {Object} GraphState
 * @property {Map<string, Node>} nodes - Map of node IDs to Node objects
 * @property {Connection[]} connections - Array of connections
 * @property {string|null} selectedNodeId - ID of currently selected node
 * @property {string|null} selectedConnectionId - ID of currently selected connection
 * @property {string|null} startNodeId - ID of the start node
 * @property {string|null} endNodeId - ID of the end node
 */

/**
 * @typedef {Object} PERTMetrics
 * @property {string} nodeId - Node identifier
 * @property {number} es - Earliest Start
 * @property {number} ef - Earliest Finish
 * @property {number} ls - Latest Start
 * @property {number} lf - Latest Finish
 * @property {number} slack - Slack time (LF - EF)
 * @property {boolean} isCritical - Whether node is on critical path
 */

export {};
