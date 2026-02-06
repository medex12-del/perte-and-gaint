import { describe, it } from 'vitest';
import * as fc from 'fast-check';
import { createNode, generateNodeLabel } from './graphFactory.js';

describe('Property Tests - Node Initialization', () => {
  it('Property 3: New nodes have zero initial metrics - Validates: Requirements 1.3', () => {
    // Feature: pert-diagram-tool, Property 3: New nodes have zero initial metrics
    // For any newly created node, its ES, EF, LS, and LF values should all be initialized to zero
    
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 10000 }), // x coordinate
        fc.integer({ min: 0, max: 10000 }), // y coordinate
        fc.integer({ min: 0, max: 100 }), // node index for label
        fc.boolean(), // isStart flag
        (x, y, index, isStart) => {
          // Create a new node with random coordinates and label
          const label = generateNodeLabel(index);
          const node = createNode(x, y, label, isStart);
          
          // Property: All PERT metrics (ES, EF, LS, LF) should be initialized to zero
          return (
            node.es === 0 &&
            node.ef === 0 &&
            node.ls === 0 &&
            node.lf === 0
          );
        }
      ),
      { numRuns: 100 }
    );
  });
});
