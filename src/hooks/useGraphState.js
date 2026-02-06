import { useReducer, useCallback } from 'react';
import { createInitialGraphState } from '../utils/graphFactory.js';
import {
  addNode as addNodeOp,
  removeNode as removeNodeOp,
  addConnection as addConnectionOp,
  removeConnection as removeConnectionOp,
  updateNodePosition as updateNodePositionOp,
  setEndNode as setEndNodeOp,
  updateConnectionDuration as updateConnectionDurationOp,
} from '../utils/graphOperations.js';
import { updateGraphWithMetrics } from '../algorithms/pertCalculations.js';

// Action types
const ActionTypes = {
  ADD_NODE: 'ADD_NODE',
  REMOVE_NODE: 'REMOVE_NODE',
  ADD_CONNECTION: 'ADD_CONNECTION',
  REMOVE_CONNECTION: 'REMOVE_CONNECTION',
  UPDATE_NODE_POSITION: 'UPDATE_NODE_POSITION',
  SET_END_NODE: 'SET_END_NODE',
  UPDATE_CONNECTION_DURATION: 'UPDATE_CONNECTION_DURATION',
  SELECT_NODE: 'SELECT_NODE',
  SELECT_CONNECTION: 'SELECT_CONNECTION',
  CLEAR_SELECTION: 'CLEAR_SELECTION',
  RECALCULATE_METRICS: 'RECALCULATE_METRICS',
  CLEAR_ALL: 'CLEAR_ALL',
  DELETE_SELECTED: 'DELETE_SELECTED',
};

/**
 * Reducer function for graph state management
 */
function graphReducer(state, action) {
  let newState;
  
  switch (action.type) {
    case ActionTypes.ADD_NODE:
      newState = addNodeOp(state, action.payload.x, action.payload.y);
      return updateGraphWithMetrics(newState);
      
    case ActionTypes.REMOVE_NODE:
      newState = removeNodeOp(state, action.payload.nodeId);
      return updateGraphWithMetrics(newState);
      
    case ActionTypes.ADD_CONNECTION:
      try {
        newState = addConnectionOp(
          state,
          action.payload.sourceId,
          action.payload.targetId,
          action.payload.duration
        );
        return updateGraphWithMetrics(newState);
      } catch (error) {
        // Return state unchanged if connection fails validation
        console.error('Failed to add connection:', error.message);
        return state;
      }
      
    case ActionTypes.REMOVE_CONNECTION:
      newState = removeConnectionOp(state, action.payload.connectionId);
      return updateGraphWithMetrics(newState);
      
    case ActionTypes.UPDATE_NODE_POSITION:
      newState = updateNodePositionOp(
        state,
        action.payload.nodeId,
        action.payload.x,
        action.payload.y
      );
      // Position updates don't require recalculation
      return newState;
      
    case ActionTypes.SET_END_NODE:
      newState = setEndNodeOp(state, action.payload.nodeId);
      return updateGraphWithMetrics(newState);
      
    case ActionTypes.UPDATE_CONNECTION_DURATION:
      try {
        newState = updateConnectionDurationOp(
          state,
          action.payload.connectionId,
          action.payload.duration
        );
        return updateGraphWithMetrics(newState);
      } catch (error) {
        console.error('Failed to update duration:', error.message);
        return state;
      }
      
    case ActionTypes.SELECT_NODE:
      return {
        ...state,
        selectedNodeId: action.payload.nodeId,
        selectedConnectionId: null,
      };
      
    case ActionTypes.SELECT_CONNECTION:
      return {
        ...state,
        selectedNodeId: null,
        selectedConnectionId: action.payload.connectionId,
      };
      
    case ActionTypes.CLEAR_SELECTION:
      return {
        ...state,
        selectedNodeId: null,
        selectedConnectionId: null,
      };
      
    case ActionTypes.RECALCULATE_METRICS:
      return updateGraphWithMetrics(state);
      
    case ActionTypes.CLEAR_ALL:
      return createInitialGraphState();
      
    case ActionTypes.DELETE_SELECTED:
      if (state.selectedNodeId) {
        newState = removeNodeOp(state, state.selectedNodeId);
        return updateGraphWithMetrics(newState);
      } else if (state.selectedConnectionId) {
        newState = removeConnectionOp(state, state.selectedConnectionId);
        return updateGraphWithMetrics(newState);
      }
      return state;
      
    default:
      return state;
  }
}

/**
 * Custom hook for managing graph state
 * @returns {Object} Graph state and action functions
 */
export function useGraphState() {
  const [state, dispatch] = useReducer(graphReducer, null, createInitialGraphState);
  
  const addNode = useCallback((x, y) => {
    dispatch({ type: ActionTypes.ADD_NODE, payload: { x, y } });
  }, []);
  
  const removeNode = useCallback((nodeId) => {
    dispatch({ type: ActionTypes.REMOVE_NODE, payload: { nodeId } });
  }, []);
  
  const addConnection = useCallback((sourceId, targetId, duration) => {
    dispatch({
      type: ActionTypes.ADD_CONNECTION,
      payload: { sourceId, targetId, duration },
    });
  }, []);
  
  const removeConnection = useCallback((connectionId) => {
    dispatch({ type: ActionTypes.REMOVE_CONNECTION, payload: { connectionId } });
  }, []);
  
  const updateNodePosition = useCallback((nodeId, x, y) => {
    dispatch({
      type: ActionTypes.UPDATE_NODE_POSITION,
      payload: { nodeId, x, y },
    });
  }, []);
  
  const setEndNode = useCallback((nodeId) => {
    dispatch({ type: ActionTypes.SET_END_NODE, payload: { nodeId } });
  }, []);
  
  const updateConnectionDuration = useCallback((connectionId, duration) => {
    dispatch({
      type: ActionTypes.UPDATE_CONNECTION_DURATION,
      payload: { connectionId, duration },
    });
  }, []);
  
  const selectNode = useCallback((nodeId) => {
    dispatch({ type: ActionTypes.SELECT_NODE, payload: { nodeId } });
  }, []);
  
  const selectConnection = useCallback((connectionId) => {
    dispatch({ type: ActionTypes.SELECT_CONNECTION, payload: { connectionId } });
  }, []);
  
  const clearSelection = useCallback(() => {
    dispatch({ type: ActionTypes.CLEAR_SELECTION });
  }, []);
  
  const recalculateMetrics = useCallback(() => {
    dispatch({ type: ActionTypes.RECALCULATE_METRICS });
  }, []);
  
  const clearAll = useCallback(() => {
    dispatch({ type: ActionTypes.CLEAR_ALL });
  }, []);
  
  const deleteSelected = useCallback(() => {
    dispatch({ type: ActionTypes.DELETE_SELECTED });
  }, []);
  
  return {
    state,
    actions: {
      addNode,
      removeNode,
      addConnection,
      removeConnection,
      updateNodePosition,
      setEndNode,
      updateConnectionDuration,
      selectNode,
      selectConnection,
      clearSelection,
      recalculateMetrics,
      clearAll,
      deleteSelected,
    },
  };
}
