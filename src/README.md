# PERT Diagram Tool - Source Structure

## Directory Structure

```
src/
├── algorithms/      # PERT calculation algorithms (forward/backward pass, critical path)
├── components/      # React components (Canvas, Node, Connection, ResultsTable, etc.)
├── test/           # Test utilities and setup
├── types/          # Type definitions and JSDoc typedefs
└── utils/          # Utility functions (graph operations, validation, etc.)
```

## Core Data Models

The application uses the following core data structures defined in `types/graph.js`:

- **Node**: Represents a task/milestone with PERT metrics (ES, EF, LS, LF)
- **Connection**: Represents a directed edge with duration between nodes
- **GraphState**: The complete application state including nodes, connections, and selections
- **PERTMetrics**: Calculated metrics for display in results table

## Testing

- **Framework**: Vitest with jsdom environment
- **Property-Based Testing**: fast-check library
- **Test Commands**:
  - `npm test` - Run all tests once
  - `npm run test:watch` - Run tests in watch mode
  - `npm run test:ui` - Open Vitest UI

## Factory Functions

The `utils/graphFactory.js` module provides factory functions for creating:
- Nodes with proper initialization (all metrics set to 0)
- Connections with unique IDs
- Initial graph state
- Unique ID generation
