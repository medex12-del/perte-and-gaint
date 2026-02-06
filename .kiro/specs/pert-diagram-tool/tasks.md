# Implementation Plan

- [x] 1. Set up project structure and core data models





  - Create directory structure for components, utilities, and algorithms
  - Define TypeScript interfaces for Node, Connection, and GraphState
  - Set up Vitest testing framework configuration
  - Install fast-check library for property-based testing
  - _Requirements: 1.1, 1.2, 1.3, 2.1_

- [x] 1.1 Write property test for node ID uniqueness





  - **Property 2: Node IDs are unique**
  - **Validates: Requirements 1.2**

- [x] 1.2 Write property test for new node initialization






  - **Property 3: New nodes have zero initial metrics**
  - **Validates: Requirements 1.3**

- [x] 2. Implement graph data structure and basic operations


  - Create GraphState management with add/remove node operations
  - Implement node ID generation with uniqueness guarantee
  - Create add/remove connection operations
  - Implement graph validation utilities
  - _Requirements: 1.1, 1.2, 2.1, 8.1, 8.2_

- [ ]* 2.1 Write property test for node creation
  - **Property 1: Node creation increases graph size**
  - **Validates: Requirements 1.1**

- [ ]* 2.2 Write property test for connection creation
  - **Property 4: Connection creation establishes directed edge**
  - **Validates: Requirements 2.1**

- [ ]* 2.3 Write property test for node deletion
  - **Property 18: Node deletion removes all connections**
  - **Validates: Requirements 8.1**

- [ ]* 2.4 Write property test for connection deletion
  - **Property 19: Connection deletion preserves nodes**
  - **Validates: Requirements 8.2**

- [x] 3. Implement cycle detection algorithm


  - Create cycle detection function using DFS
  - Implement connection validation that prevents cycles
  - Add error handling for cycle detection
  - _Requirements: 2.5_

- [ ]* 3.1 Write property test for cycle detection
  - **Property 6: Cycle detection prevents invalid connections**
  - **Validates: Requirements 2.5**

- [x] 4. Implement input validation utilities


  - Create duration validation function for non-negative numbers
  - Implement error message generation for invalid inputs
  - Add validation for connection operations
  - _Requirements: 2.3, 7.2, 7.4_

- [ ]* 4.1 Write property test for duration validation
  - **Property 5: Duration validation accepts only non-negative numbers**
  - **Validates: Requirements 2.3, 7.2**

- [ ]* 4.2 Write property test for invalid duration rejection
  - **Property 17: Invalid duration rejected with unchanged state**
  - **Validates: Requirements 7.4**

- [x] 5. Implement PERT calculation algorithms


  - Create topological sort function for DAG traversal
  - Implement forward pass algorithm for ES/EF calculation
  - Implement backward pass algorithm for LS/LF calculation
  - Create slack time calculation function
  - Implement critical path identification logic
  - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 6.3, 9.1_

- [ ]* 5.1 Write property test for forward pass
  - **Property 9: Forward pass calculates ES and EF correctly**
  - **Validates: Requirements 5.1**

- [ ]* 5.2 Write property test for backward pass
  - **Property 10: Backward pass calculates LS and LF correctly**
  - **Validates: Requirements 5.2**

- [ ]* 5.3 Write property test for end node LF equals EF
  - **Property 12: End node triggers backward pass**
  - **Validates: Requirements 4.5, 5.5**

- [ ]* 5.4 Write property test for critical path identification
  - **Property 15: Critical path nodes have zero slack**
  - **Validates: Requirements 6.3, 6.4, 9.1**

- [x] 6. Implement state management with React hooks


  - Create useGraphState custom hook with reducer
  - Implement actions for all graph operations
  - Add automatic recalculation triggers on state changes
  - Implement start/end node designation logic
  - _Requirements: 1.5, 4.2, 4.4, 4.5, 8.4, 8.5_

- [ ]* 6.1 Write property test for single end node
  - **Property 8: Single end node designation**
  - **Validates: Requirements 4.4**

- [ ]* 6.2 Write property test for end node deletion
  - **Property 21: End node deletion clears designation**
  - **Validates: Requirements 8.5**

- [ ]* 6.3 Write property test for calculation updates
  - **Property 11: Calculations update all node metrics**
  - **Validates: Requirements 5.3, 6.5**

- [x] 7. Create Node component with rendering


  - Implement Node component with semi-circular SVG shape
  - Display ES, EF, LS, LF values in compartments
  - Add node identifier display
  - Implement visual states (normal, selected, critical path, end node)
  - Add context menu for end node selection
  - _Requirements: 1.4, 4.1, 4.3, 9.2_

- [x] 8. Create Connection component with rendering


  - Implement Connection component with SVG arrow
  - Display duration label on connection
  - Add visual states (normal, selected, critical path)
  - Implement click handler for duration editing
  - _Requirements: 2.4, 7.1, 9.3_

- [x] 9. Implement drag and drop functionality


  - Add mouse event handlers for node dragging
  - Implement real-time position updates during drag
  - Update connected edges during drag operations
  - Trigger recalculation on drag end
  - Add visual feedback during drag
  - _Requirements: 3.1, 3.2, 3.3, 3.4_

- [ ]* 9.1 Write property test for position updates
  - **Property 7: Node position updates after drag**
  - **Validates: Requirements 3.1**

- [x] 10. Create Canvas component


  - Implement Canvas component with SVG container
  - Render all nodes and connections
  - Handle canvas-level events (clicks, selections)
  - Implement connection creation mode
  - Add zoom and pan capabilities
  - _Requirements: 1.1, 2.1, 3.1_

- [x] 11. Create Toolbar component


  - Implement "Add Node" button with handler
  - Add "Delete" button for selected elements
  - Create "Clear All" button with confirmation
  - Display current mode and instructions
  - Add connection mode toggle
  - _Requirements: 1.1, 8.1, 8.2_

- [x] 12. Create ResultsTable component


  - Implement table with columns for ID, ES, EF, LS, LF, Slack
  - Calculate and display slack time for each node
  - Highlight critical path nodes
  - Add sorting capabilities
  - Implement automatic updates on graph changes
  - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5_

- [ ]* 12.1 Write property test for table completeness
  - **Property 13: Results table contains all nodes**
  - **Validates: Requirements 6.1**

- [ ]* 12.2 Write property test for table metrics
  - **Property 14: Results table includes all required metrics**
  - **Validates: Requirements 6.2**

- [x] 13. Implement connection duration editing

  - Add inline editing for connection duration labels
  - Implement validation on duration changes
  - Trigger recalculation after valid duration update
  - Display error messages for invalid inputs
  - _Requirements: 7.1, 7.2, 7.3, 7.4_

- [ ]* 13.1 Write property test for duration modification
  - **Property 16: Duration modification triggers recalculation**
  - **Validates: Requirements 7.3**

- [x] 14. Implement deletion operations

  - Add keyboard handler for Delete key
  - Implement node deletion with connection cleanup
  - Implement connection deletion
  - Trigger recalculation after deletions
  - Handle start/end node deletion edge cases
  - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5_

- [ ]* 14.1 Write property test for deletion recalculation
  - **Property 20: Deletion triggers recalculation**
  - **Validates: Requirements 8.3**

- [x] 15. Implement critical path visualization

  - Add visual highlighting for critical path nodes
  - Add visual highlighting for critical path connections
  - Update highlighting automatically on graph changes
  - Implement distinct styling (color, thickness, etc.)
  - _Requirements: 9.1, 9.2, 9.3, 9.4_

- [ ]* 15.1 Write property test for critical path updates
  - **Property 22: Critical path updates with graph changes**
  - **Validates: Requirements 9.4**

- [x] 16. Integrate all components in App


  - Wire Canvas, Toolbar, and ResultsTable components
  - Connect state management across components
  - Implement global event handlers
  - Add error boundary for error handling
  - Implement responsive layout
  - _Requirements: All_

- [x] 17. Add error handling and user feedback

  - Implement error messages for all validation failures
  - Add user feedback for cycle detection
  - Display warnings for missing start/end nodes
  - Handle disconnected graph scenarios
  - Add loading states for calculations
  - _Requirements: 2.5, 7.4_

- [x] 18. Implement accessibility features


  - Add keyboard navigation for all operations
  - Implement ARIA labels for screen readers
  - Add focus management
  - Ensure high contrast support
  - Test with keyboard-only navigation
  - _Requirements: All_

- [ ]* 19. Write integration tests
  - Test complete workflow: add nodes, connect, calculate
  - Test editing and deletion workflows
  - Test error scenarios and recovery
  - Test state consistency across components

- [x] 20. Add styling and polish

  - Create CSS for all components
  - Implement responsive design
  - Add animations for state transitions
  - Style critical path highlighting
  - Polish user interface elements
  - _Requirements: All_

- [x] 21. Final checkpoint - Ensure all tests pass



  - Ensure all tests pass, ask the user if questions arise.
