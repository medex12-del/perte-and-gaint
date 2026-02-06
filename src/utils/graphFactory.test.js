import { describe, it, expect } from 'vitest';
import { createNode, createConnection, createInitialGraphState, generateId, generateNodeLabel } from './graphFactory.js';

describe('graphFactory', () => {
  describe('generateId', () => {
    it('should generate unique IDs', () => {
      const id1 = generateId();
      const id2 = generateId();
      expect(id1).not.toBe(id2);
      expect(typeof id1).toBe('string');
      expect(typeof id2).toBe('string');
    });
  });

  describe('generateNodeLabel', () => {
    it('should generate Start for index 0', () => {
      expect(generateNodeLabel(0)).toBe('Start');
    });

    it('should generate letters for indices 1-26', () => {
      expect(generateNodeLabel(1)).toBe('A');
      expect(generateNodeLabel(2)).toBe('B');
      expect(generateNodeLabel(26)).toBe('Z');
    });

    it('should generate double letters for indices > 26', () => {
      expect(generateNodeLabel(27)).toBe('AA');
      expect(generateNodeLabel(28)).toBe('AB');
    });
  });

  describe('createNode', () => {
    it('should create a node with correct initial values', () => {
      const node = createNode(100, 200, 'A');
      
      expect(node.x).toBe(100);
      expect(node.y).toBe(200);
      expect(node.label).toBe('A');
      expect(node.es).toBe(0);
      expect(node.ef).toBe(0);
      expect(node.ls).toBe(0);
      expect(node.lf).toBe(0);
      expect(node.isStart).toBe(false);
      expect(node.isEnd).toBe(false);
      expect(typeof node.id).toBe('string');
    });

    it('should create a start node when specified', () => {
      const node = createNode(100, 200, 'Start', true);
      expect(node.isStart).toBe(true);
      expect(node.label).toBe('Start');
    });
  });

  describe('createConnection', () => {
    it('should create a connection with correct values', () => {
      const connection = createConnection('node1', 'node2', 5);
      
      expect(connection.sourceId).toBe('node1');
      expect(connection.targetId).toBe('node2');
      expect(connection.duration).toBe(5);
      expect(typeof connection.id).toBe('string');
    });
  });

  describe('createInitialGraphState', () => {
    it('should create a graph state with a Start node', () => {
      const state = createInitialGraphState();
      
      expect(state.nodes).toBeInstanceOf(Map);
      expect(state.nodes.size).toBe(1);
      expect(state.connections).toEqual([]);
      expect(state.selectedNodeId).toBeNull();
      expect(state.selectedConnectionId).toBeNull();
      expect(state.startNodeId).not.toBeNull();
      expect(state.endNodeId).toBeNull();
      
      const startNode = state.nodes.get(state.startNodeId);
      expect(startNode.label).toBe('Start');
      expect(startNode.isStart).toBe(true);
    });
  });
});
