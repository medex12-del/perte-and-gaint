# PERT Diagram Tool - Design Document

## Overview

The PERT Diagram Tool is a React-based web application that enables users to create, manipulate, and analyze project network diagrams using the PERT (Program Evaluation and Review Technique) methodology. The application provides an interactive canvas for building directed acyclic graphs (DAGs) representing project tasks and dependencies, with automatic calculation of critical path metrics.

The system architecture follows a component-based design pattern leveraging React's state management capabilities. The core functionality includes:

- Interactive canvas for node creation and manipulation
- Connection management with duration inputs
- Real-time PERT calculations (ES, EF, LS, LF, slack)
- Critical path identification and visualization
- Tabular results display

## Architecture

The application follows a layered architecture:

```
┌─────────────────────────────────────────┐
│         Presentation Layer              │
│  (React Components + Canvas Rendering)  │
└─────────────────────────────────────────┘
                  ↓
┌─────────────────────────────────────────┐
│         Application Layer               │
│    (State Management + Event Handlers)  │
└─────────────────────────────────────────┘
                  ↓
┌─────────────────────────────────────────┐
│         Business Logic Layer            │
│  (PERT Algorithms + Graph Operations)   │
└─────────────────────────────────────────┘
                  ↓
┌─────────────────────────────────────────┐
│         Data Layer                      │
│    (Graph Data Structure + State)       │
└─────────────────────────────────────────┘
```

### Technology Stack

- **Frontend Framework**: React 18+ with hooks
- **Canvas Rendering**: HTML5 Canvas API or SVG
- **State Management**: React useState/useReducer
- **Styling**: CSS Modules or styled-components
- **Build Tool**: Vite (already configured)

## Components and Interfaces

### Core Components

#### 1. App Component
- Root component managing global state
- Coordinates between Canvas and ResultsTable components
- Handles toolbar actions (Add Node, Delete, etc.)

#### 2. Canvas Component
- Renders the interactive diagram area
- Manages node positioning and drag operations
- Handles connection drawing and selection
- Dispatches events for node/connection operations

#### 3. Node Component
- Renders individual PERT nodes with ES/EF/LS/LF compartments
- Displays node identifier
- Provides visual feedback for selection, dragging, and critical path status
- Handles context menu for end node selection

#### 4. Connection Component
- Renders directed edges between nodes
- Displays duration labels
- Provides interaction for duration editing
- Highlights critical path connections

#### 5. ResultsTable Component
- Displays calculated metrics in tabular format
- Shows node ID, ES, EF, LS, LF, and slack time
- Highlights critical path nodes
- Updates automatically when diagram changes

#### 6. Toolbar Component
- Provides action buttons (Add Node, Delete, Clear)
- Shows current mode (e.g., connecting nodes)
- Displays instructions or status messages

### Component Interfaces

```typescript
interface Node {
  id: string;
  x: number;
  y: number;
  es: number;  // Earliest Start
  ef: number;  // Earliest Finish
  ls: number;  // Latest Start
  lf: number;  // Latest Finish
  isStart: boolean;
  isEnd: boolean;
}

interface Connection {
  id: string;
  sourceId: string;
  targetId: string;
  duration: number;
}

interface GraphState {
  nodes: Map<string, Node>;
  connections: Connection[];
  selectedNodeId: string | null;
  selectedConnectionId: string | null;
  startNodeId: string | null;
  endNodeId: string | null;
}

interface PERTMetrics {
  nodeId: string;
  es: number;
  ef: number;
  ls: number;
  lf: number;
  slack: number;
  isCritical: boolean;
}
```

## Data Models

### Graph Data Structure

The application maintains a directed graph representation:

- **Nodes**: Stored in a Map for O(1) lookup by ID
- **Connections**: Stored as an array of edge objects
- **Adjacency Information**: Computed on-demand for algorithm execution

### State Management

The application state includes:

1. **Graph State**: Nodes, connections, and selection state
2. **UI State**: Drag state, connection mode, context menu visibility
3. **Computed State**: PERT metrics, critical path nodes

State updates trigger:
- Re-rendering of affected components
- Recalculation of PERT metrics
- Update of results table

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*


### Property 1: Node creation increases graph size
*For any* graph state, adding a new node should increase the total node count by exactly one.
**Validates: Requirements 1.1**

### Property 2: Node IDs are unique
*For any* graph state with multiple nodes, no two nodes should share the same identifier.
**Validates: Requirements 1.2**

### Property 3: New nodes have zero initial metrics
*For any* newly created node, its ES, EF, LS, and LF values should all be initialized to zero.
**Validates: Requirements 1.3**

### Property 4: Connection creation establishes directed edge
*For any* pair of distinct nodes (source, target), creating a connection should result in a directed edge from source to target in the graph.
**Validates: Requirements 2.1**

### Property 5: Duration validation accepts only non-negative numbers
*For any* input value, the system should accept it as a valid duration if and only if it is a non-negative number.
**Validates: Requirements 2.3, 7.2**

### Property 6: Cycle detection prevents invalid connections
*For any* acyclic graph and any proposed connection, if adding that connection would create a cycle, the system should reject it.
**Validates: Requirements 2.5**

### Property 7: Node position updates after drag
*For any* node and any drag operation with new coordinates, the node's position should reflect the new coordinates after the operation completes.
**Validates: Requirements 3.1**

### Property 8: Single end node designation
*For any* graph state, at most one node should be designated as the end node at any time.
**Validates: Requirements 4.4**

### Property 9: Forward pass calculates ES and EF correctly
*For any* valid DAG with a start node, the ES of each node should equal the maximum EF of all predecessor nodes, and EF should equal ES plus the maximum incoming edge duration.
**Validates: Requirements 5.1**

### Property 10: Backward pass calculates LS and LF correctly
*For any* valid DAG with an end node, the LF of each node should equal the minimum LS of all successor nodes, and LS should equal LF minus the maximum incoming edge duration.
**Validates: Requirements 5.2**

### Property 11: Calculations update all node metrics
*For any* graph state change that triggers recalculation, all nodes should have their ES, EF, LS, and LF values updated, and these values should be reflected in both the graph state and the results table.
**Validates: Requirements 5.3, 6.5**

### Property 12: End node triggers backward pass
*For any* graph with an end node set, the LF value of the end node should equal its EF value, serving as the starting point for backward pass calculations.
**Validates: Requirements 4.5, 5.5**

### Property 13: Results table contains all nodes
*For any* graph state, the results table should contain exactly one row for each node in the graph.
**Validates: Requirements 6.1**

### Property 14: Results table includes all required metrics
*For any* node in the results table, the row should contain the node identifier, ES, EF, LS, LF, and slack time values.
**Validates: Requirements 6.2**

### Property 15: Critical path nodes have zero slack
*For any* node marked as being on the critical path, its slack time (LF - EF) should equal zero.
**Validates: Requirements 6.3, 6.4, 9.1**

### Property 16: Duration modification triggers recalculation
*For any* connection with a modified duration value, the system should recalculate all PERT metrics for the entire graph.
**Validates: Requirements 7.3**

### Property 17: Invalid duration rejected with unchanged state
*For any* connection and any invalid duration input, the connection's duration should remain unchanged after the rejection.
**Validates: Requirements 7.4**

### Property 18: Node deletion removes all connections
*For any* node with incoming and outgoing connections, deleting the node should remove both the node and all its associated connections from the graph.
**Validates: Requirements 8.1**

### Property 19: Connection deletion preserves nodes
*For any* connection between two nodes, deleting the connection should remove only the connection while both nodes remain in the graph.
**Validates: Requirements 8.2**

### Property 20: Deletion triggers recalculation
*For any* graph state, deleting a node or connection should trigger a complete recalculation of PERT metrics for all remaining nodes.
**Validates: Requirements 8.3**

### Property 21: End node deletion clears designation
*For any* graph with an end node, deleting that node should result in no node being designated as the end node.
**Validates: Requirements 8.5**

### Property 22: Critical path updates with graph changes
*For any* graph modification (adding/removing nodes or connections, changing durations), the set of nodes identified as being on the critical path should be recalculated.
**Validates: Requirements 9.4**

## Error Handling

### Input Validation Errors

1. **Invalid Duration Input**
   - Error: User enters non-numeric or negative value for connection duration
   - Handling: Display error message, reject input, maintain previous valid value
   - User Feedback: "Duration must be a non-negative number"

2. **Cycle Detection**
   - Error: User attempts to create connection that would form a cycle
   - Handling: Prevent connection creation, display explanation
   - User Feedback: "Cannot create connection: would create a cycle in the graph"

### State Errors

3. **Missing Start Node**
   - Error: Calculations attempted with no start node
   - Handling: Skip calculations, display warning
   - User Feedback: "Add at least one node to begin"

4. **Missing End Node**
   - Error: Backward pass attempted without end node designation
   - Handling: Skip backward pass, display instruction
   - User Feedback: "Select an end node to calculate critical path"

5. **Disconnected Graph**
   - Error: Graph contains nodes unreachable from start node
   - Handling: Calculate metrics only for reachable nodes, mark others as undefined
   - User Feedback: "Some nodes are not connected to the start node"

### Operation Errors

6. **Invalid Node Selection**
   - Error: User attempts operation on non-existent node
   - Handling: Ignore operation, log warning
   - Recovery: Clear selection state

7. **Self-Loop Attempt**
   - Error: User attempts to connect node to itself
   - Handling: Prevent connection, display error
   - User Feedback: "Cannot connect a node to itself"

## Testing Strategy

### Unit Testing

The application will use **Vitest** as the testing framework (already compatible with Vite setup). Unit tests will focus on:

1. **Graph Operations**
   - Adding/removing nodes and connections
   - Node ID generation and uniqueness
   - Connection validation

2. **PERT Algorithm Functions**
   - Forward pass calculation with known inputs
   - Backward pass calculation with known inputs
   - Slack time calculation
   - Critical path identification

3. **State Management**
   - State updates after operations
   - Selection state management
   - Start/end node designation

4. **Utility Functions**
   - Cycle detection algorithm
   - Graph traversal functions
   - Coordinate calculations

### Property-Based Testing

The application will use **fast-check** for property-based testing in JavaScript/TypeScript. Each property-based test will:

- Run a minimum of 100 iterations
- Be tagged with a comment referencing the specific correctness property from this design document
- Use the format: `// Feature: pert-diagram-tool, Property X: [property text]`

Property-based tests will verify:

1. **Graph Invariants**
   - Node uniqueness across random operations
   - Acyclic property maintained after random connection attempts
   - Single end node invariant

2. **Algorithm Correctness**
   - Forward pass produces valid ES/EF values for random DAGs
   - Backward pass produces valid LS/LF values for random DAGs
   - Slack calculation formula holds for all nodes

3. **State Consistency**
   - Graph state remains consistent after random sequences of operations
   - Results table always matches graph state
   - Critical path identification is consistent with zero-slack definition

4. **Input Validation**
   - Duration validation correctly classifies random inputs
   - Invalid operations are properly rejected

### Integration Testing

Integration tests will verify:

1. **Component Interaction**
   - Canvas operations update results table
   - Toolbar actions modify graph state correctly
   - Node context menu actions trigger appropriate state changes

2. **End-to-End Workflows**
   - Complete diagram creation and calculation flow
   - Editing existing diagrams
   - Deleting and restructuring graphs

### Test Data Generators

For property-based testing, we will implement generators for:

- **Random DAGs**: Generate valid directed acyclic graphs with random node counts and connections
- **Random Durations**: Generate non-negative numeric values
- **Random Coordinates**: Generate valid canvas positions
- **Random Operation Sequences**: Generate sequences of valid user operations

## Implementation Notes

### PERT Algorithm Implementation

#### Forward Pass Algorithm
```
For each node in topological order from start:
  ES[node] = max(EF[predecessor] for all predecessors)
  EF[node] = ES[node] + max(duration[edge] for incoming edges)
```

#### Backward Pass Algorithm
```
For each node in reverse topological order from end:
  LF[node] = min(LS[successor] for all successors)
  LS[node] = LF[node] - max(duration[edge] for incoming edges)
```

#### Critical Path Identification
```
For each node:
  slack[node] = LF[node] - EF[node]
  isCritical[node] = (slack[node] == 0)
```

### Performance Considerations

1. **Calculation Optimization**
   - Cache topological sort results
   - Only recalculate when graph structure changes
   - Use incremental updates when only durations change

2. **Rendering Optimization**
   - Use React.memo for node and connection components
   - Implement virtual scrolling for large graphs
   - Debounce drag operations

3. **State Management**
   - Use useReducer for complex state updates
   - Implement undo/redo with state history
   - Optimize re-renders with proper dependency arrays

### Accessibility Considerations

1. **Keyboard Navigation**
   - Tab through nodes and connections
   - Arrow keys for node selection
   - Enter/Space for actions
   - Delete key for removal

2. **Screen Reader Support**
   - ARIA labels for all interactive elements
   - Announce state changes
   - Provide text alternatives for visual information

3. **Visual Accessibility**
   - High contrast mode support
   - Configurable colors for critical path
   - Scalable text and UI elements
