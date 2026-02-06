import { describe, it, expect } from 'vitest';
import {
  topologicalSort,
  forwardPass,
  backwardPass,
  calculateSlack,
  identifyCriticalPath,
  calculatePERTMetrics,
  updateGraphWithMetrics,
} from './pertCalculations.js';
import { createInitialGraphState } from '../utils/graphFactory.js';
import { addNode, addConnection, setEndNode } from '../utils/graphOperations.js';

describe('pertCalculations', () => {
  describe('topologicalSort', () => {
    it('should sort a simple linear graph', () => {
      let state = createInitialGraphState();
      const startId = state.startNodeId;
      state = addNode(state, 100, 0);
      const node2 = Array.from(state.nodes.values()).find(n => n.label === 'A').id;
      state = addNode(state, 200, 0);
      const node3 = Array.from(state.nodes.values()).find(n => n.label === 'B').id;
      state = addConnection(state, startId, node2, 5);
      state = addConnection(state, node2, node3, 3);
      
      const sorted = topologicalSort(state);
      
      expect(sorted).toEqual([startId, node2, node3]);
    });

    it('should handle graph with multiple start nodes', () => {
      let state = createInitialGraphState();
      const startId = state.startNodeId;
      state = addNode(state, 100, 0);
      const node2 = Array.from(state.nodes.values()).find(n => n.label === 'A').id;
      state = addNode(state, 200, 0);
      const node3 = Array.from(state.nodes.values()).find(n => n.label === 'B').id;
      state = addConnection(state, startId, node3, 5);
      state = addConnection(state, node2, node3, 3);
      
      const sorted = topologicalSort(state);
      
      expect(sorted.length).toBe(3);
      expect(sorted[2]).toBe(node3); // node3 should be last
    });
  });

  describe('forwardPass', () => {
    it('should calculate ES and EF for linear graph', () => {
      let state = createInitialGraphState();
      state = addNode(state, 0, 0);
      const node1 = Array.from(state.nodes.keys())[0];
      state = addNode(state, 100, 0);
      const node2 = Array.from(state.nodes.keys())[1];
      state = addNode(state, 200, 0);
      const node3 = Array.from(state.nodes.keys())[2];
      state = addConnection(state, node1, node2, 5);
      state = addConnection(state, node2, node3, 3);
      
      const results = forwardPass(state);
      
      expect(results.get(node1)).toEqual({ es: 0, ef: 0 });
      expect(results.get(node2)).toEqual({ es: 5, ef: 5 });
      expect(results.get(node3)).toEqual({ es: 8, ef: 8 });
    });

    it('should handle convergent paths', () => {
      let state = createInitialGraphState();
      state = addNode(state, 0, 0);
      const node1 = Array.from(state.nodes.keys())[0];
      state = addNode(state, 100, 0);
      const node2 = Array.from(state.nodes.keys())[1];
      state = addNode(state, 100, 100);
      const node3 = Array.from(state.nodes.keys())[2];
      state = addNode(state, 200, 50);
      const node4 = Array.from(state.nodes.keys())[3];
      state = addConnection(state, node1, node2, 5);
      state = addConnection(state, node1, node3, 10);
      state = addConnection(state, node2, node4, 2);
      state = addConnection(state, node3, node4, 3);
      
      const results = forwardPass(state);
      
      expect(results.get(node1)).toEqual({ es: 0, ef: 0 });
      expect(results.get(node2)).toEqual({ es: 5, ef: 5 });
      expect(results.get(node3)).toEqual({ es: 10, ef: 10 });
      expect(results.get(node4)).toEqual({ es: 13, ef: 13 }); // max(5+2, 10+3) = 13
    });
  });

  describe('backwardPass', () => {
    it('should calculate LS and LF for linear graph', () => {
      let state = createInitialGraphState();
      state = addNode(state, 0, 0);
      const node1 = Array.from(state.nodes.keys())[0];
      state = addNode(state, 100, 0);
      const node2 = Array.from(state.nodes.keys())[1];
      state = addNode(state, 200, 0);
      const node3 = Array.from(state.nodes.keys())[2];
      state = addConnection(state, node1, node2, 5);
      state = addConnection(state, node2, node3, 3);
      state = setEndNode(state, node3);
      
      const forwardResults = forwardPass(state);
      const backwardResults = backwardPass(state, forwardResults);
      
      expect(backwardResults.get(node3)).toEqual({ ls: 8, lf: 8 });
      expect(backwardResults.get(node2)).toEqual({ ls: 5, lf: 5 });
      expect(backwardResults.get(node1)).toEqual({ ls: 0, lf: 0 });
    });

    it('should handle divergent paths', () => {
      let state = createInitialGraphState();
      state = addNode(state, 0, 0);
      const node1 = Array.from(state.nodes.keys())[0];
      state = addNode(state, 100, 0);
      const node2 = Array.from(state.nodes.keys())[1];
      state = addNode(state, 100, 100);
      const node3 = Array.from(state.nodes.keys())[2];
      state = addNode(state, 200, 50);
      const node4 = Array.from(state.nodes.keys())[3];
      state = addConnection(state, node1, node2, 5);
      state = addConnection(state, node1, node3, 10);
      state = addConnection(state, node2, node4, 2);
      state = addConnection(state, node3, node4, 3);
      state = setEndNode(state, node4);
      
      const forwardResults = forwardPass(state);
      const backwardResults = backwardPass(state, forwardResults);
      
      expect(backwardResults.get(node4)).toEqual({ ls: 13, lf: 13 });
      expect(backwardResults.get(node3)).toEqual({ ls: 10, lf: 10 });
      expect(backwardResults.get(node2)).toEqual({ ls: 11, lf: 11 }); // 13 - 2 = 11
      expect(backwardResults.get(node1)).toEqual({ ls: 0, lf: 0 }); // min(11-5, 10-10) = 0
    });
  });

  describe('calculateSlack', () => {
    it('should calculate slack correctly', () => {
      expect(calculateSlack(10, 10)).toBe(0);
      expect(calculateSlack(15, 10)).toBe(5);
      expect(calculateSlack(8, 5)).toBe(3);
    });
  });

  describe('identifyCriticalPath', () => {
    it('should identify critical path in linear graph', () => {
      let state = createInitialGraphState();
      state = addNode(state, 0, 0);
      const node1 = Array.from(state.nodes.keys())[0];
      state = addNode(state, 100, 0);
      const node2 = Array.from(state.nodes.keys())[1];
      state = addNode(state, 200, 0);
      const node3 = Array.from(state.nodes.keys())[2];
      state = addConnection(state, node1, node2, 5);
      state = addConnection(state, node2, node3, 3);
      state = setEndNode(state, node3);
      
      const forwardResults = forwardPass(state);
      const backwardResults = backwardPass(state, forwardResults);
      const criticalNodes = identifyCriticalPath(state, forwardResults, backwardResults);
      
      expect(criticalNodes.has(node1)).toBe(true);
      expect(criticalNodes.has(node2)).toBe(true);
      expect(criticalNodes.has(node3)).toBe(true);
    });

    it('should identify critical path with non-critical nodes', () => {
      let state = createInitialGraphState();
      state = addNode(state, 0, 0);
      const node1 = Array.from(state.nodes.keys())[0];
      state = addNode(state, 100, 0);
      const node2 = Array.from(state.nodes.keys())[1];
      state = addNode(state, 100, 100);
      const node3 = Array.from(state.nodes.keys())[2];
      state = addNode(state, 200, 50);
      const node4 = Array.from(state.nodes.keys())[3];
      state = addConnection(state, node1, node2, 5);
      state = addConnection(state, node1, node3, 10);
      state = addConnection(state, node2, node4, 2);
      state = addConnection(state, node3, node4, 3);
      state = setEndNode(state, node4);
      
      const forwardResults = forwardPass(state);
      const backwardResults = backwardPass(state, forwardResults);
      const criticalNodes = identifyCriticalPath(state, forwardResults, backwardResults);
      
      expect(criticalNodes.has(node1)).toBe(true);
      expect(criticalNodes.has(node3)).toBe(true);
      expect(criticalNodes.has(node4)).toBe(true);
      expect(criticalNodes.has(node2)).toBe(false); // node2 has slack
    });
  });

  describe('calculatePERTMetrics', () => {
    it('should calculate complete metrics for all nodes', () => {
      let state = createInitialGraphState();
      const startId = state.startNodeId;
      state = addNode(state, 100, 0);
      const node2 = Array.from(state.nodes.values()).find(n => n.label === 'A').id;
      state = addConnection(state, startId, node2, 5);
      state = setEndNode(state, node2);
      
      const metrics = calculatePERTMetrics(state);
      
      expect(metrics.length).toBe(2);
      expect(metrics.find(m => m.nodeId === startId)).toMatchObject({
        es: 0,
        ef: 0,
        ls: 0,
        lf: 0,
        slack: 0,
        isCritical: true,
      });
      expect(metrics.find(m => m.nodeId === node2)).toMatchObject({
        es: 5,
        ef: 5,
        ls: 5,
        lf: 5,
        slack: 0,
        isCritical: true,
      });
    });
  });

  describe('updateGraphWithMetrics', () => {
    it('should update node objects with calculated metrics', () => {
      let state = createInitialGraphState();
      state = addNode(state, 0, 0);
      const node1 = Array.from(state.nodes.keys())[0];
      state = addNode(state, 100, 0);
      const node2 = Array.from(state.nodes.keys())[1];
      state = addConnection(state, node1, node2, 5);
      state = setEndNode(state, node2);
      
      const updatedState = updateGraphWithMetrics(state);
      
      const node1Data = updatedState.nodes.get(node1);
      expect(node1Data.es).toBe(0);
      expect(node1Data.ef).toBe(0);
      expect(node1Data.ls).toBe(0);
      expect(node1Data.lf).toBe(0);
      
      const node2Data = updatedState.nodes.get(node2);
      expect(node2Data.es).toBe(5);
      expect(node2Data.ef).toBe(5);
      expect(node2Data.ls).toBe(5);
      expect(node2Data.lf).toBe(5);
    });
  });
});
