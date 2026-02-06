import { describe, it } from 'vitest';
import * as fc from 'fast-check';
import { createNode, generateNodeLabel } from './graphFactory.js';
import { createInitialGraphState } from './graphFactory.js';
import { addNode } from './graphOperations.js';

describe('Property Tests - Node ID Uniqueness', () => {
  it('Property 2: Node IDs are unique - Validates: Requirements 1.2', () => {
    // Feature: pert-diagram-tool, Property 2: Node IDs are unique
    // For any graph state with multiple nodes, no two nodes should share the same identifier
    
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            x: fc.integer({ min: 0, max: 1000 }),
            y: fc.integer({ min: 0, max: 1000 }),
          }),
          { minLength: 1, maxLength: 50 }
        ),
        (nodeConfigs) => {
          // Create a graph state (starts with Start node)
          let graphState = createInitialGraphState();
          
          // Add multiple nodes
          for (const config of nodeConfigs) {
            graphState = addNode(graphState, config.x, config.y);
          }
          
          // Collect all node IDs
          const nodeIds = new Set();
          for (const node of graphState.nodes.values()) {
            nodeIds.add(node.id);
          }
          
          // Property: The number of unique IDs should equal the number of nodes
          return nodeIds.size === graphState.nodes.size;
        }
      ),
      { numRuns: 100 }
    );
  });
});
