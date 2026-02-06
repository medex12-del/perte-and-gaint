import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useGraphState } from './useGraphState.js';

describe('useGraphState', () => {
  it('should initialize with Start node', () => {
    const { result } = renderHook(() => useGraphState());
    
    expect(result.current.state.nodes.size).toBe(1);
    expect(result.current.state.connections.length).toBe(0);
    expect(result.current.state.selectedNodeId).toBeNull();
    expect(result.current.state.selectedConnectionId).toBeNull();
    expect(result.current.state.startNodeId).not.toBeNull();
    expect(result.current.state.endNodeId).toBeNull();
    
    const startNode = result.current.state.nodes.get(result.current.state.startNodeId);
    expect(startNode.label).toBe('Start');
    expect(startNode.isStart).toBe(true);
  });

  it('should add a node with letter label', () => {
    const { result } = renderHook(() => useGraphState());
    
    act(() => {
      result.current.actions.addNode(100, 200);
    });
    
    expect(result.current.state.nodes.size).toBe(2);
    const nodes = Array.from(result.current.state.nodes.values());
    const newNode = nodes.find(n => n.label === 'A');
    expect(newNode).toBeDefined();
    expect(newNode.x).toBe(100);
    expect(newNode.y).toBe(200);
    expect(newNode.isStart).toBe(false);
  });

  it('should remove a node', () => {
    const { result } = renderHook(() => useGraphState());
    
    act(() => {
      result.current.actions.addNode(100, 200);
    });
    
    const nodes = Array.from(result.current.state.nodes.values());
    const nodeToRemove = nodes.find(n => n.label === 'A');
    
    act(() => {
      result.current.actions.removeNode(nodeToRemove.id);
    });
    
    expect(result.current.state.nodes.size).toBe(1); // Only Start remains
  });

  it('should add a connection between nodes', () => {
    const { result } = renderHook(() => useGraphState());
    
    act(() => {
      result.current.actions.addNode(100, 200);
      result.current.actions.addNode(300, 400);
    });
    
    const [node1Id, node2Id] = Array.from(result.current.state.nodes.keys());
    
    act(() => {
      result.current.actions.addConnection(node1Id, node2Id, 5);
    });
    
    expect(result.current.state.connections.length).toBe(1);
    expect(result.current.state.connections[0].sourceId).toBe(node1Id);
    expect(result.current.state.connections[0].targetId).toBe(node2Id);
    expect(result.current.state.connections[0].duration).toBe(5);
  });

  it('should remove a connection', () => {
    const { result } = renderHook(() => useGraphState());
    
    act(() => {
      result.current.actions.addNode(100, 200);
      result.current.actions.addNode(300, 400);
    });
    
    const [node1Id, node2Id] = Array.from(result.current.state.nodes.keys());
    
    act(() => {
      result.current.actions.addConnection(node1Id, node2Id, 5);
    });
    
    const connectionId = result.current.state.connections[0].id;
    
    act(() => {
      result.current.actions.removeConnection(connectionId);
    });
    
    expect(result.current.state.connections.length).toBe(0);
  });

  it('should update node position', () => {
    const { result } = renderHook(() => useGraphState());
    
    act(() => {
      result.current.actions.addNode(100, 200);
    });
    
    const nodeId = Array.from(result.current.state.nodes.keys())[0];
    
    act(() => {
      result.current.actions.updateNodePosition(nodeId, 300, 400);
    });
    
    const node = result.current.state.nodes.get(nodeId);
    expect(node.x).toBe(300);
    expect(node.y).toBe(400);
  });

  it('should set end node', () => {
    const { result } = renderHook(() => useGraphState());
    
    act(() => {
      result.current.actions.addNode(100, 200);
    });
    
    const nodeId = Array.from(result.current.state.nodes.keys())[0];
    
    act(() => {
      result.current.actions.setEndNode(nodeId);
    });
    
    expect(result.current.state.endNodeId).toBe(nodeId);
    expect(result.current.state.nodes.get(nodeId).isEnd).toBe(true);
  });

  it('should only have one end node at a time', () => {
    const { result } = renderHook(() => useGraphState());
    
    act(() => {
      result.current.actions.addNode(100, 200);
      result.current.actions.addNode(300, 400);
    });
    
    const [node1Id, node2Id] = Array.from(result.current.state.nodes.keys());
    
    act(() => {
      result.current.actions.setEndNode(node1Id);
    });
    
    expect(result.current.state.endNodeId).toBe(node1Id);
    
    act(() => {
      result.current.actions.setEndNode(node2Id);
    });
    
    expect(result.current.state.endNodeId).toBe(node2Id);
    expect(result.current.state.nodes.get(node1Id).isEnd).toBe(false);
    expect(result.current.state.nodes.get(node2Id).isEnd).toBe(true);
  });

  it('should update connection duration', () => {
    const { result } = renderHook(() => useGraphState());
    
    act(() => {
      result.current.actions.addNode(100, 200);
      result.current.actions.addNode(300, 400);
    });
    
    const [node1Id, node2Id] = Array.from(result.current.state.nodes.keys());
    
    act(() => {
      result.current.actions.addConnection(node1Id, node2Id, 5);
    });
    
    const connectionId = result.current.state.connections[0].id;
    
    act(() => {
      result.current.actions.updateConnectionDuration(connectionId, 10);
    });
    
    expect(result.current.state.connections[0].duration).toBe(10);
  });

  it('should select and clear node selection', () => {
    const { result } = renderHook(() => useGraphState());
    
    act(() => {
      result.current.actions.addNode(100, 200);
    });
    
    const nodeId = Array.from(result.current.state.nodes.keys())[0];
    
    act(() => {
      result.current.actions.selectNode(nodeId);
    });
    
    expect(result.current.state.selectedNodeId).toBe(nodeId);
    
    act(() => {
      result.current.actions.clearSelection();
    });
    
    expect(result.current.state.selectedNodeId).toBeNull();
  });

  it('should delete selected node', () => {
    const { result } = renderHook(() => useGraphState());
    
    act(() => {
      result.current.actions.addNode(100, 200);
    });
    
    const nodes = Array.from(result.current.state.nodes.values());
    const nodeToDelete = nodes.find(n => n.label === 'A');
    
    act(() => {
      result.current.actions.selectNode(nodeToDelete.id);
      result.current.actions.deleteSelected();
    });
    
    expect(result.current.state.nodes.size).toBe(1); // Only Start remains
  });

  it('should clear all nodes and connections', () => {
    const { result } = renderHook(() => useGraphState());
    
    act(() => {
      result.current.actions.addNode(100, 200);
      result.current.actions.addNode(300, 400);
    });
    
    const [node1Id, node2Id] = Array.from(result.current.state.nodes.values())
      .filter(n => n.label !== 'Start')
      .map(n => n.id);
    
    act(() => {
      result.current.actions.addConnection(node1Id, node2Id, 5);
    });
    
    act(() => {
      result.current.actions.clearAll();
    });
    
    expect(result.current.state.nodes.size).toBe(1); // Start node recreated
    expect(result.current.state.connections.length).toBe(0);
  });

  it('should automatically recalculate metrics when adding nodes', () => {
    const { result } = renderHook(() => useGraphState());
    
    act(() => {
      result.current.actions.addNode(100, 200);
    });
    
    const nodeId = Array.from(result.current.state.nodes.keys())[0];
    const node = result.current.state.nodes.get(nodeId);
    
    // Metrics should be initialized
    expect(node.es).toBe(0);
    expect(node.ef).toBe(0);
    expect(node.ls).toBe(0);
    expect(node.lf).toBe(0);
  });

  it('should automatically recalculate metrics when adding connections', () => {
    const { result } = renderHook(() => useGraphState());
    
    act(() => {
      result.current.actions.addNode(100, 200);
      result.current.actions.addNode(300, 400);
    });
    
    const [node1Id, node2Id] = Array.from(result.current.state.nodes.keys());
    
    act(() => {
      result.current.actions.addConnection(node1Id, node2Id, 5);
      result.current.actions.setEndNode(node2Id);
    });
    
    const node2 = result.current.state.nodes.get(node2Id);
    expect(node2.es).toBe(5);
    expect(node2.ef).toBe(5);
  });
});
