# Route-Finding Production System - Documentation

## Overview
This is a production system implementation for route-finding that demonstrates two different agent types: **Goal-Based Agents** and **Utility-Based Agents**. The system clearly defines initial states, goal states, and production rules for state transitions.

---

## System Components

### 1. **State Space Definition**

#### Initial State (Starting Location)
- **Definition:** The node where the agent begins its journey
- **Default:** City A
- **Configurable:** User can select any node as the starting point
- **Representation:** A single node identifier (A, B, C, D, E, or F)

#### Goal State (Destination)
- **Definition:** The target node the agent must reach
- **Default:** City F
- **Configurable:** User can select any node as the destination
- **Representation:** A single node identifier
- **Success Condition:** Agent's current state equals the goal state

#### State Transitions
A state transition moves the agent from one node to another. A transition is valid if an edge exists between two nodes in the graph.

---

### 2. **Production Rules**

The system implements **forward chaining** with production rules in the form:
```
IF [at node X] THEN [can move to node Y with cost Z]
```

#### Example Rules:
- `IF at A THEN move to B with cost 4`
- `IF at A THEN move to C with cost 2`
- `IF at B THEN move to D with cost 5`
- `IF at B THEN move to C with cost 1`
- `IF at C THEN move to E with cost 4`
- `IF at D THEN move to F with cost 2`
- `IF at E THEN move to D with cost 3`
- `IF at E THEN move to F with cost 4`

#### Rule Application
- The system maintains the current state (current node)
- For each cycle, all applicable production rules are evaluated
- The agent selects which rule to apply based on its strategy
- Each rule application results in a state transition

#### Edge Costs
Each production rule includes a cost (distance/weight). This represents:
- Real-world distance between cities
- Time to travel between locations
- Fuel consumption
- Any other measurable resource

---

## Agent Types

### 1. **Goal-Based Agent (Breadth-First Search)**

#### Algorithm: BFS (Breadth-First Search)

**Objective:** Reach the goal state with the **minimum number of steps**

**Strategy:**
- Explores all nodes at the current depth level before going deeper
- Maintains a queue of paths to explore
- Treats all edges as equal (ignores costs)
- Guarantees finding a path with the fewest moves

**Key Characteristics:**
- ✓ **Optimality:** Minimizes number of steps
- ✓ **Completeness:** Guaranteed to find a path if one exists
- ✗ **Cost Efficiency:** May produce longer total cost paths
- ✗ **Memory:** Requires storing all nodes at current depth

**When to Use:**
- When minimizing the number of moves is critical
- When all transitions have similar importance
- In puzzles or games where move count matters

**Example Result:**
```
Path: A → C → E → F
Steps: 3
Total Distance: 2 + 4 + 4 = 10 units
Nodes Explored: 4
```

---

### 2. **Utility-Based Agent (Dijkstra's Algorithm)**

#### Algorithm: Dijkstra's Shortest Path

**Objective:** Reach the goal state with the **minimum total cost**

**Strategy:**
- Evaluates cumulative path cost for each potential route
- Maintains a priority queue sorted by distance from start
- Always explores the lowest-cost unvisited node next
- Guarantees finding the path with minimum total cost

**Key Characteristics:**
- ✓ **Optimality:** Minimizes total cost/distance
- ✓ **Completeness:** Guaranteed to find a path if one exists
- ✓ **Realistic:** Models real-world constraints (distance, fuel, time)
- ✗ **Efficiency:** May take more steps than BFS

**When to Use:**
- In GPS/navigation systems
- When minimizing resources (fuel, cost, time) matters
- In logistics and transportation planning
- When edge costs vary significantly

**Example Result:**
```
Path: A → B → C → E → F
Steps: 4
Total Distance: 4 + 1 + 4 + 4 = 13 units
Nodes Explored: 5
```

---

## Graph Structure

### Nodes (Cities)
- **City A** - Starting location (default)
- **City B** - Intermediate hub
- **City C** - Central junction
- **City D** - Secondary hub
- **City E** - Another junction
- **City F** - Destination (default)

### Edges with Costs
```
A ↔ B (cost: 4)
A ↔ C (cost: 2)
B ↔ D (cost: 5)
B ↔ C (cost: 1)
C ↔ E (cost: 4)
D ↔ F (cost: 2)
E ↔ D (cost: 3)
E ↔ F (cost: 4)
```

**Note:** The graph is bidirectional (undirected), so each edge can be traversed in both directions.

---

## Key Differences Between Agent Types

| Aspect | Goal-Based Agent | Utility-Based Agent |
|--------|------------------|-------------------|
| **Algorithm** | Breadth-First Search | Dijkstra's Algorithm |
| **Primary Optimization** | Number of steps | Total cost/distance |
| **Edge Consideration** | Ignores costs | Considers all costs |
| **Search Depth** | Explores breadth-first | Explores by cost order |
| **Best Path For** | Fewest moves | Minimum total cost |
| **Real-World Use** | Puzzle solving | Navigation/logistics |
| **Memory Usage** | Higher (queue-based) | Moderate (priority queue) |

### Example Scenario
For the path A → F:

**Goal-Based Agent might find:**
- Path: A → C → E → F (3 steps, 10 total cost)

**Utility-Based Agent would find:**
- Path: A → B → D → F (3 steps, 11 total cost)
- OR better: A → C → E → F (3 steps, 10 total cost)

---

## System Features

### Interactive Visualization
- **Graph Display:** Visual representation of the network
- **Node Highlighting:** Current path nodes are highlighted
- **Cost Display:** Edge costs visible on connections
- **Path Coloring:** Different colors for each agent's solution

### Configurable Parameters
- Select any starting node (initial state)
- Select any destination node (goal state)
- Reset system between executions
- Run agents independently or compare results

### Performance Metrics
Each agent execution reports:
- **Path:** The sequence of nodes visited
- **Number of Steps:** Count of edges traversed
- **Total Distance:** Sum of all edge costs
- **Nodes Explored:** Count of nodes examined during search
- **Execution Time:** Milliseconds to find the solution

### Comparison Analysis
When both agents complete, the system provides:
- Path efficiency comparison
- Cost optimization analysis
- Search efficiency metrics
- Strategic recommendations

---

## How to Use

1. **Open** the system in a web browser (open `index.html`)
2. **Set Initial State:** Select starting city from dropdown
3. **Set Goal State:** Select destination city from dropdown
4. **Run Agents:**
   - Click "Run Goal-Based Agent" to execute BFS
   - Click "Run Utility-Based Agent" to execute Dijkstra's
5. **View Results:** Compare the two paths and metrics
6. **Adjust & Compare:** Change states and run again for different scenarios

---

## Production System Properties

This implementation demonstrates all key properties of production systems:

1. **State Space:** Well-defined set of possible conditions (nodes)
2. **Initial State:** Clear starting point (City A by default)
3. **Goal State:** Explicit target state (City F by default)
4. **Operators/Rules:** Set of production rules for state transitions
5. **Rule Application:** Forward chaining - applies rules to current state
6. **Search Strategy:** Two different strategies for exploring state space
7. **Completeness:** Both agents guarantee finding solutions when they exist
8. **Optimality:** Each agent optimizes for its respective objective

---

## Learning Outcomes

By interacting with this system, you'll understand:

✓ How production systems represent problems  
✓ The difference between goal-seeking and utility-based reasoning  
✓ How search algorithms explore state spaces  
✓ Trade-offs between different optimization objectives  
✓ Real-world applications of pathfinding algorithms  
✓ How to evaluate and compare agent strategies  

---

## Code Architecture

### Classes

#### `RouteGraph`
- Manages nodes, edges, and adjacency list
- Provides graph structure and production rules
- Handles bidirectional edge representation

#### `GoalBasedAgent`
- Implements Breadth-First Search
- Minimizes number of steps
- Returns path, step count, distance, and exploration metrics

#### `UtilityBasedAgent`
- Implements Dijkstra's Algorithm
- Minimizes total distance/cost
- Returns optimized path with metrics

#### `VisualizationManager`
- Handles canvas-based graph rendering
- Highlights agent paths with colors
- Displays node labels and edge costs

### Application State
Manages current system configuration and agent results for comparison.

---

## Technical Stack

- **HTML5:** Structure and semantic markup
- **CSS3:** Responsive design with gradients and animations
- **JavaScript (ES6+):** Object-oriented design with classes
- **Canvas API:** Graph visualization and rendering

No external dependencies required—fully self-contained!

---

## Conclusion

This route-finding production system provides a practical, interactive demonstration of:
- How intelligent agents solve problems using production rules
- The importance of choosing the right search strategy
- Trade-offs between different optimization criteria
- Real-world applications in navigation and logistics

Experiment with different starting and goal states to see how each agent adapts its strategy based on the problem constraints!
