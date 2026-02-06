# Requirements Document

## Introduction

This document specifies the requirements for a PERT (Program Evaluation and Review Technique) diagram web application. The system enables users to create interactive network diagrams by adding nodes, connecting them with weighted edges, and automatically calculating critical path metrics including earliest start (ES), earliest finish (EF), latest start (LS), and latest finish (LF) times for project management analysis.

## Glossary

- **PERT Diagram**: A project management tool that uses a network diagram to represent tasks and their dependencies
- **Node**: A visual element representing a task or milestone in the project, containing ES, EF, LS, and LF values
- **Connection**: A directed edge between two nodes representing task dependency, labeled with duration
- **Start Node**: The initial node in the PERT diagram where the project begins
- **End Node**: A user-selected terminal node where critical path calculations terminate
- **ES (Earliest Start)**: The earliest time a task can begin
- **EF (Earliest Finish)**: The earliest time a task can complete
- **LS (Latest Start)**: The latest time a task can begin without delaying the project
- **LF (Latest Finish)**: The latest time a task can complete without delaying the project
- **Slack Time**: The difference between latest and earliest times (LF - EF or LS - ES)
- **Critical Path**: The sequence of nodes with zero slack time that determines minimum project duration
- **System**: The PERT diagram web application

## Requirements

### Requirement 1

**User Story:** As a project manager, I want to add nodes to the canvas, so that I can represent tasks in my project network.

#### Acceptance Criteria

1. WHEN a user clicks an "Add Node" button THEN the System SHALL create a new node on the canvas
2. WHEN a node is created THEN the System SHALL assign it a unique identifier
3. WHEN a node is created THEN the System SHALL initialize its ES, EF, LS, and LF values to zero
4. WHEN a node is displayed THEN the System SHALL render it as a semi-circular shape with visible compartments for ES, EF, LS, and LF values
5. WHEN the first node is added THEN the System SHALL automatically designate it as the start node

### Requirement 2

**User Story:** As a project manager, I want to create connections between nodes, so that I can define task dependencies and durations.

#### Acceptance Criteria

1. WHEN a user selects a source node and a target node THEN the System SHALL create a directed connection from source to target
2. WHEN a connection is created THEN the System SHALL prompt the user to input a duration value
3. WHEN a duration value is entered THEN the System SHALL validate that it is a non-negative number
4. WHEN a connection is displayed THEN the System SHALL render it as an arrow with the duration label visible
5. WHEN a connection would create a cycle THEN the System SHALL prevent the connection and notify the user

### Requirement 3

**User Story:** As a project manager, I want to move nodes on the canvas, so that I can organize the diagram layout clearly.

#### Acceptance Criteria

1. WHEN a user drags a node THEN the System SHALL update the node position in real-time
2. WHEN a node is moved THEN the System SHALL update all connected edges to maintain visual connectivity
3. WHEN a node is being dragged THEN the System SHALL provide visual feedback indicating the drag operation
4. WHEN a node is released THEN the System SHALL finalize the position and trigger recalculation if needed

### Requirement 4

**User Story:** As a project manager, I want to select an end node, so that I can define where the critical path calculation should terminate.

#### Acceptance Criteria

1. WHEN a user right-clicks a node THEN the System SHALL display a context menu with an option to set it as the end node
2. WHEN a user selects "Set as End Node" THEN the System SHALL designate that node as the end node
3. WHEN an end node is set THEN the System SHALL provide visual indication distinguishing it from other nodes
4. WHEN a new end node is selected THEN the System SHALL remove the end node designation from any previously selected end node
5. WHERE an end node is selected THEN the System SHALL automatically trigger critical path calculations

### Requirement 5

**User Story:** As a project manager, I want the system to automatically calculate PERT metrics, so that I can analyze the project timeline without manual computation.

#### Acceptance Criteria

1. WHEN the diagram structure changes THEN the System SHALL recalculate ES and EF values using forward pass algorithm
2. WHEN the diagram structure changes THEN the System SHALL recalculate LS and LF values using backward pass algorithm
3. WHEN calculations are performed THEN the System SHALL update all node displays with new ES, EF, LS, and LF values
4. WHEN the start node has incoming connections THEN the System SHALL ignore those connections in calculations
5. WHERE an end node is selected THEN the System SHALL use it as the terminal point for backward pass calculations

### Requirement 6

**User Story:** As a project manager, I want to view a results table, so that I can see all calculated metrics in a structured format.

#### Acceptance Criteria

1. WHEN calculations are complete THEN the System SHALL display a table containing all nodes and their metrics
2. WHEN the table is displayed THEN the System SHALL include columns for node identifier, ES, EF, LS, LF, and slack time
3. WHEN the table is displayed THEN the System SHALL calculate and show slack time as the difference between LF and EF
4. WHEN the table is displayed THEN the System SHALL highlight nodes on the critical path with zero slack
5. WHEN the diagram changes THEN the System SHALL automatically update the results table

### Requirement 7

**User Story:** As a project manager, I want to edit connection durations, so that I can update task estimates as the project evolves.

#### Acceptance Criteria

1. WHEN a user clicks on a connection THEN the System SHALL allow editing of the duration value
2. WHEN a duration is modified THEN the System SHALL validate the new value is a non-negative number
3. WHEN a valid duration is entered THEN the System SHALL update the connection label and trigger recalculation
4. WHEN an invalid duration is entered THEN the System SHALL reject the change and display an error message

### Requirement 8

**User Story:** As a project manager, I want to delete nodes and connections, so that I can correct mistakes or restructure the project network.

#### Acceptance Criteria

1. WHEN a user selects a node and presses delete THEN the System SHALL remove the node and all its connections
2. WHEN a user selects a connection and presses delete THEN the System SHALL remove only that connection
3. WHEN a node is deleted THEN the System SHALL trigger recalculation of the remaining network
4. WHEN the start node is deleted and other nodes exist THEN the System SHALL designate the next available node as the start node
5. WHEN the end node is deleted THEN the System SHALL clear the end node designation

### Requirement 9

**User Story:** As a project manager, I want the critical path to be visually highlighted, so that I can quickly identify the most important task sequence.

#### Acceptance Criteria

1. WHEN critical path calculations are complete THEN the System SHALL identify all nodes with zero slack time
2. WHEN critical path nodes are identified THEN the System SHALL highlight them with a distinct visual style
3. WHEN critical path connections are identified THEN the System SHALL highlight them with a distinct visual style
4. WHEN the diagram changes THEN the System SHALL update the critical path highlighting automatically
