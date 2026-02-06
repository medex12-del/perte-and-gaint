import { describe, it, expect } from 'vitest';
import {
  addNode,
  removeNode,
  addConnection,
  removeConnection,
  wouldCreateCycle,
  isValidDuration,
  updateNodePosition,
  setEndNode,
  updateConnectionDuration,
} from './graphOperations.js';
import { createInitialGraphState } from './graphFactory.js';

describe('graphOperations', () => {
  describe('addNode', () => {
    it('should add a node to graph with letter label', () => {
      const state = createInitialGraphState();
      const newState = addNode(state, 100, 200);
      
      expect(newState.nodes.size).toBe(2); // Start + new node
      const nodes = Array.from(newState.nodes.values());
      const newNode = nodes.find(n => n.label === 'A');
      expect(newNode).toBeDefined();
      expect(newNode.x).toBe(100);
      expect(newNode.y).toBe(200);
      expect(newNode.isStart).toBe(false);
    });

    it('should add multiple nodes with sequential labels', () => {
      let state = createInitialGraphState();
      state = addNode(state, 100, 200);
      state = addNode(state, 300, 400);
      
      expect(state.nodes.size).toBe(3); // Start + A + B
      const nodes = Array.from(state.nodes.values());
      expect(nodes.find(n => n.label === 'Start')).toBeDefined();
      expect(nodes.find(n => n.label === 'A')).toBeDefined();
      expect(nodes.find(n => n.label === 'B')).toBeDefined();
    });

    it('should reuse missing labels when nodes are deleted', () => {
      let state = createInitialGraphState();
      state = addNode(state, 100, 200); // A
      state = addNode(state, 200, 200); // B
      state = addNode(state, 300, 200); // C
      
      // Delete node B
      const nodeB = Array.from(state.nodes.values()).find(n => n.label === 'B');
      state = removeNode(state, nodeB.id);
      
      // Add a new node - should be labeled B (filling the gap)
      state = addNode(state, 400, 200);
      const nodes = Array.from(state.nodes.values());
      const newNode = nodes.find(n => n.x === 400);
      expect(newNode.label).toBe('B');
    });
  });

  describe('removeNode', () => {
    it('should remove a node and its connections', () => {
      let state = createInitialGraphState();
      state = addNode(state, 100, 200);
      const node1Id = Array.from(state.nodes.values()).find(n => n.label === 'A').id;
      state = addNode(state, 300, 400);
      const node2Id = Array.from(state.nodes.values()).find(n => n.label === 'B').id;
      state = addConnection(state, node1Id, node2Id, 5);
      
      state = removeNode(state, node1Id);
      
      expect(state.nodes.size).toBe(2); // Start + B
      expect(state.connections.length).toBe(0);
      expect(state.nodes.has(node1Id)).toBe(false);
    });

    it('should handle start node deletion', () => {
      let state = createInitialGraphState();
      state = addNode(state, 100, 200);
      const node1Id = state.startNodeId;
      state = addNode(state, 300, 400);
      
      state = removeNode(state, node1Id);
      
      expect(state.startNodeId).not.toBe(node1Id);
      expect(state.startNodeId).not.toBeNull();
    });

    it('should clear end node designation when end node is deleted', () => {
      let state = createInitialGraphState();
      state = addNode(state, 100, 200);
      const nodeId = Array.from(state.nodes.keys())[0];
      state = setEndNode(state, nodeId);
      
      state = removeNode(state, nodeId);
      
      expect(state.endNodeId).toBeNull();
    });
  });

  describe('addConnection', () => {
    it('should add a valid connection', () => {
      let state = createInitialGraphState();
      state = addNode(state, 100, 200);
      const node1Id = Array.from(state.nodes.keys())[0];
      state = addNode(state, 300, 400);
      const node2Id = Array.from(state.nodes.keys())[1];
      
      state = addConnection(state, node1Id, node2Id, 5);
      
      expect(state.connections.length).toBe(1);
      expect(state.connections[0].sourceId).toBe(node1Id);
      expect(state.connections[0].targetId).toBe(node2Id);
      expect(state.connections[0].duration).toBe(5);
    });

    it('should throw error for self-loop', () => {
      let state = createInitialGraphState();
      state = addNode(state, 100, 200);
      const nodeId = Array.from(state.nodes.keys())[0];
      
      expect(() => addConnection(state, nodeId, nodeId, 5)).toThrow('Cannot connect a node to itself');
    });

    it('should throw error for negative duration', () => {
      let state = createInitialGraphState();
      state = addNode(state, 100, 200);
      const node1Id = Array.from(state.nodes.keys())[0];
      state = addNode(state, 300, 400);
      const node2Id = Array.from(state.nodes.keys())[1];
      
      expect(() => addConnection(state, node1Id, node2Id, -5)).toThrow('Duration must be a non-negative number');
    });

    it('should throw error when creating cycle', () => {
      let state = createInitialGraphState();
      state = addNode(state, 100, 200);
      const node1Id = Array.from(state.nodes.keys())[0];
      state = addNode(state, 300, 400);
      const node2Id = Array.from(state.nodes.keys())[1];
      state = addConnection(state, node1Id, node2Id, 5);
      
      expect(() => addConnection(state, node2Id, node1Id, 3)).toThrow('would create a cycle');
    });
  });

  describe('removeConnection', () => {
    it('should remove a connection', () => {
      let state = createInitialGraphState();
      state = addNode(state, 100, 200);
      const node1Id = Array.from(state.nodes.keys())[0];
      state = addNode(state, 300, 400);
      const node2Id = Array.from(state.nodes.keys())[1];
      state = addConnection(state, node1Id, node2Id, 5);
      const connId = state.connections[0].id;
      
      state = removeConnection(state, connId);
      
      expect(state.connections.length).toBe(0);
    });
  });

  describe('wouldCreateCycle', () => {
    it('should detect simple cycle', () => {
      let state = createInitialGraphState();
      state = addNode(state, 100, 200);
      const node1Id = Array.from(state.nodes.keys())[0];
      state = addNode(state, 300, 400);
      const node2Id = Array.from(state.nodes.keys())[1];
      state = addConnection(state, node1Id, node2Id, 5);
      
      expect(wouldCreateCycle(state, node2Id, node1Id)).toBe(true);
    });

    it('should not detect cycle in valid DAG', () => {
      let state = createInitialGraphState();
      state = addNode(state, 100, 200);
      const node1Id = Array.from(state.nodes.keys())[0];
      state = addNode(state, 300, 400);
      const node2Id = Array.from(state.nodes.keys())[1];
      state = addNode(state, 500, 600);
      const node3Id = Array.from(state.nodes.keys())[2];
      state = addConnection(state, node1Id, node2Id, 5);
      
      expect(wouldCreateCycle(state, node2Id, node3Id)).toBe(false);
    });
  });

  describe('isValidDuration', () => {
    it('should accept non-negative numbers', () => {
      expect(isValidDuration(0)).toBe(true);
      expect(isValidDuration(5)).toBe(true);
      expect(isValidDuration(100.5)).toBe(true);
    });

    it('should reject negative numbers', () => {
      expect(isValidDuration(-1)).toBe(false);
      expect(isValidDuration(-0.5)).toBe(false);
    });

    it('should reject non-finite values', () => {
      expect(isValidDuration(Infinity)).toBe(false);
      expect(isValidDuration(NaN)).toBe(false);
    });
  });

  describe('updateNodePosition', () => {
    it('should update node position', () => {
      let state = createInitialGraphState();
      state = addNode(state, 100, 200);
      const nodeId = Array.from(state.nodes.keys())[0];
      
      state = updateNodePosition(state, nodeId, 300, 400);
      
      const node = state.nodes.get(nodeId);
      expect(node.x).toBe(300);
      expect(node.y).toBe(400);
    });
  });

  describe('setEndNode', () => {
    it('should set end node designation', () => {
      let state = createInitialGraphState();
      state = addNode(state, 100, 200);
      const nodeId = Array.from(state.nodes.keys())[0];
      
      state = setEndNode(state, nodeId);
      
      expect(state.endNodeId).toBe(nodeId);
      expect(state.nodes.get(nodeId).isEnd).toBe(true);
    });

    it('should clear previous end node when setting new one', () => {
      let state = createInitialGraphState();
      state = addNode(state, 100, 200);
      const node1Id = Array.from(state.nodes.keys())[0];
      state = addNode(state, 300, 400);
      const node2Id = Array.from(state.nodes.keys())[1];
      
      state = setEndNode(state, node1Id);
      state = setEndNode(state, node2Id);
      
      expect(state.endNodeId).toBe(node2Id);
      expect(state.nodes.get(node1Id).isEnd).toBe(false);
      expect(state.nodes.get(node2Id).isEnd).toBe(true);
    });
  });

  describe('updateConnectionDuration', () => {
    it('should update connection duration', () => {
      let state = createInitialGraphState();
      state = addNode(state, 100, 200);
      const node1Id = Array.from(state.nodes.keys())[0];
      state = addNode(state, 300, 400);
      const node2Id = Array.from(state.nodes.keys())[1];
      state = addConnection(state, node1Id, node2Id, 5);
      const connId = state.connections[0].id;
      
      state = updateConnectionDuration(state, connId, 10);
      
      expect(state.connections[0].duration).toBe(10);
    });

    it('should throw error for invalid duration', () => {
      let state = createInitialGraphState();
      state = addNode(state, 100, 200);
      const node1Id = Array.from(state.nodes.keys())[0];
      state = addNode(state, 300, 400);
      const node2Id = Array.from(state.nodes.keys())[1];
      state = addConnection(state, node1Id, node2Id, 5);
      const connId = state.connections[0].id;
      
      expect(() => updateConnectionDuration(state, connId, -5)).toThrow('Duration must be a non-negative number');
    });
  });
});
