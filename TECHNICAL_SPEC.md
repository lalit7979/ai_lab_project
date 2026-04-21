# Route-Finding Production System - Technical Specification

## 1. Production System Formal Definition

### System ⟨S, R, I, G⟩

- **S:** State Space - Set of all possible configurations
- **R:** Production Rules - Set of state transition rules
- **I:** Initial State - Starting configuration
- **G:** Goal State(s) - Desired configuration(s)

---

## 2. State Space (S)

### Representation
Each state is represented by:
- **Current Node:** One of {A, B, C, D, E, F}
- **State:** Node identifier (String)

### Example States
```
State 0: "A" (at City A)
State 1: "B" (at City B)
State 2: "C" (at City C)
... and so on
```

### Complete State Space
```
S = {A, B, C, D, E, F}
|S| = 6 possible states
```

---

## 3. Production Rules (R)

### Rule Format
```
Rule i: (condition, action) where:
  condition: current_state = Node_X
  action: move_to(Node_Y, cost)
```

### Formal Rule Representation
```
r1: A → {(B, 4), (C, 2)}
r2: B → {(A, 4), (D, 5), (C, 1)}
r3: C → {(A, 2), (B, 1), (E, 4)}
r4: D → {(B, 5), (F, 2), (E, 3)}
r5: E → {(C, 4), (D, 3), (F, 4)}
r6: F → {(D, 2), (E, 4)}
```

### Rule Application
```
Applicability Check: Is current_state = condition?
  If YES: Generate successor states from action
  If NO: Rule not applicable
```

### Adjacency Matrix Representation
```
     A  B  C  D  E  F
A    0  4  2  ∞  ∞  ∞
B    4  0  1  5  ∞  ∞
C    2  1  0  ∞  4  ∞
D    ∞  5  ∞  0  3  2
E    ∞  ∞  4  3  0  4
F    ∞  ∞  ∞  2  4  0

(∞ = no direct edge, costs on diagonals)
```

---

## 4. Initial and Goal States

### Default Configuration
```
I = A (Initial State)
G = F (Goal State)
```

### Goal Test Function
```javascript
goalTest(currentState, goalState) {
  return currentState === goalState;
}
```

### Path Representation
```
Solution Path: [I → S1 → S2 → ... → G]
Example: [A → C → E → F]
```

---

## 5. Goal-Based Agent Algorithm (BFS)

### Pseudo-code

```
function BREADTH_FIRST_SEARCH(initialState, goalState, graph):
    queue = [initial_path]
    explored = {}
    
    while queue is not empty:
        path = queue.dequeue()
        node = last_node(path)
        
        if node == goalState:
            return path
        
        if node not in explored:
            explored.add(node)
            
            neighbors = graph.adjacencyList[node]
            for each neighbor in neighbors:
                if neighbor not in explored:
                    new_path = path + [neighbor]
                    queue.enqueue(new_path)
    
    return failure (no path found)
```

### Characteristics

**Time Complexity:** O(b^d) where:
- b = branching factor (average number of neighbors per node)
- d = depth of goal

**Space Complexity:** O(b^d)

**Key Property:** Explores nodes in order of increasing distance (in steps) from start.

### Execution Flow for A→F

```
Step 0: Queue = [[A]], Explored = {}
Step 1: 
  - Dequeue [A], Explore neighbors: B(4), C(2)
  - Explored = {A}
  - Queue = [[A,B], [A,C]]

Step 2:
  - Dequeue [A,B], Explore neighbors: D(5), C(1)
  - Explored = {A, B}
  - Queue = [[A,C], [A,B,D], [A,B,C]]

Step 3:
  - Dequeue [A,C], Explore neighbors: E(4)
  - Explored = {A, B, C}
  - Queue = [[A,B,D], [A,B,C], [A,C,E]]

Step 4:
  - Dequeue [A,B,D], Explore neighbors: F(2)
  - Explored = {A, B, C, D}
  - Queue = [[A,B,C], [A,C,E], [A,B,D,F]]

Step 5:
  - Dequeue [A,B,C], Already explored
  - Queue = [[A,C,E], [A,B,D,F]]

Step 6:
  - Dequeue [A,C,E], Explore neighbors: F(4)
  - Explored = {A, B, C, D, E}
  - Queue = [[A,B,D,F], [A,C,E,F]]

Step 7:
  - Dequeue [A,B,D,F]
  - F == goalState → RETURN [A,B,D,F]

Result: Path = [A → B → D → F]
Steps = 3, Total Distance = 4 + 5 + 2 = 11
```

---

## 6. Utility-Based Agent Algorithm (Dijkstra's)

### Pseudo-code

```
function DIJKSTRA(initialState, goalState, graph):
    distances = {node: ∞ for all nodes}
    distances[initialState] = 0
    previous = {node: null for all nodes}
    visited = {}
    priorityQueue = [(initialState, 0)]
    
    while priorityQueue is not empty:
        current, currentDist = priorityQueue.extractMin()
        
        if current == goalState:
            return reconstruct_path(previous, goalState)
        
        if current in visited:
            continue
        
        visited.add(current)
        
        neighbors = graph.adjacencyList[current]
        for each neighbor, cost in neighbors:
            newDist = currentDist + cost
            
            if newDist < distances[neighbor]:
                distances[neighbor] = newDist
                previous[neighbor] = current
                priorityQueue.insert((neighbor, newDist))
    
    return failure (no path found)

function reconstruct_path(previous, goalState):
    path = []
    current = goalState
    
    while current != null:
        path.prepend(current)
        current = previous[current]
    
    return path
```

### Characteristics

**Time Complexity:** O((V + E) log V) where:
- V = number of vertices (nodes)
- E = number of edges

**Space Complexity:** O(V)

**Key Property:** Always explores the lowest-cost unvisited node next.

### Execution Flow for A→F

```
Step 0:
  distances = {A:0, B:∞, C:∞, D:∞, E:∞, F:∞}
  previous = {A:null, B:null, C:null, D:null, E:null, F:null}
  Queue = [(A, 0)]

Step 1: Process A (dist=0)
  Neighbors: B(4), C(2)
  distances[B] = 0 + 4 = 4, previous[B] = A
  distances[C] = 0 + 2 = 2, previous[C] = A
  Queue = [(C, 2), (B, 4)]

Step 2: Process C (dist=2)
  Neighbors: A(2)✗, B(1), E(4)
  distances[B] = min(4, 2+1) = 3, previous[B] = C
  distances[E] = 2 + 4 = 6, previous[E] = C
  Queue = [(B, 3), (E, 6)]

Step 3: Process B (dist=3)
  Neighbors: A(4)✗, D(5), C(1)✗
  distances[D] = 3 + 5 = 8, previous[D] = B
  Queue = [(E, 6), (D, 8)]

Step 4: Process E (dist=6)
  Neighbors: C(4)✗, D(3), F(4)
  distances[D] = min(8, 6+3) = 8 (no change)
  distances[F] = 6 + 4 = 10, previous[F] = E
  Queue = [(D, 8), (F, 10)]

Step 5: Process D (dist=8)
  Neighbors: B(5)✗, F(2), E(3)✗
  distances[F] = min(10, 8+2) = 10 (no change)
  Queue = [(F, 10)]

Step 6: Process F (dist=10)
  Current == goalState → RECONSTRUCT PATH
  Path reconstruction:
    F ← E ← C ← A
    Result: [A, C, E, F]

Result: Path = [A → C → E → F]
Steps = 3, Total Distance = 2 + 4 + 4 = 10
```

---

## 7. Comparison Table

| Metric | BFS (Goal-Based) | Dijkstra (Utility-Based) |
|--------|------------------|------------------------|
| Algorithm Type | Uninformed Search | Informed Search |
| Optimality | Minimum steps | Minimum cost |
| Completeness | Yes | Yes |
| Time Complexity | O(b^d) | O((V+E)log V) |
| Space Complexity | O(b^d) | O(V) |
| Uses Edge Weights | No | Yes |
| Best Case | Goal near root | Low-cost direct path |
| Worst Case | Goal far away | All edges visited |

---

## 8. Search Space Analysis

### For A→F Problem

**BFS Solution:**
```
Path: A → B → D → F
Depth: 3
Nodes Evaluated: 5
Cost: 11 units
Optimality: Optimal for minimum steps
```

**Dijkstra Solution:**
```
Path: A → C → E → F
Depth: 3
Nodes Evaluated: 5
Cost: 10 units
Optimality: Optimal for minimum cost
```

### Decision Factors

Choose **Goal-Based (BFS)** when:
- Minimizing number of steps is critical
- All edges have similar importance
- Quick solution is preferred
- Memory is abundant

Choose **Utility-Based (Dijkstra)** when:
- Minimizing cost/distance/time is critical
- Edge weights vary significantly
- Resources are limited
- Optimal solution is required

---

## 9. Implementation Details

### Graph Representation
```javascript
class RouteGraph {
  nodes: {nodeId: {label, x, y}}
  edges: [{from, to, cost}]
  adjacencyList: {nodeId: [{to, cost}]}
}
```

### Result Object Structure
```javascript
{
  path: [String],           // Array of nodes visited
  success: Boolean,         // Whether goal was reached
  steps: Number,            // Number of transitions
  distance: Number,         // Total cost
  explored: Number,         // Nodes examined
  time: String,             // Execution time in ms
  pathsExplored: [[String]] // All paths considered
}
```

---

## 10. Convergence and Termination

### Goal-Based Agent (BFS)
- **Terminates when:** Goal found or queue empty
- **Guaranteed termination:** Yes (finite state space)
- **Infinite loops:** Prevented by visited set

### Utility-Based Agent (Dijkstra)
- **Terminates when:** Goal found or priority queue empty
- **Guaranteed termination:** Yes (finite state space)
- **Infinite loops:** Prevented by visited set

---

## 11. Validation Criteria

### For Valid Solution
1. Path starts at initial state
2. Path ends at goal state
3. Consecutive nodes in path are connected by edges
4. Total distance equals sum of edge costs
5. All paths are comparable in validity

### Edge Cases
- **No path exists:** Return failure with explored count
- **Single node solution:** I = G, path = [I], steps = 0
- **Invalid initial/goal:** Should be validated before execution

---

## Summary

This production system successfully demonstrates:

✓ **Clear state space definition** with 6 nodes  
✓ **Well-defined production rules** for all transitions  
✓ **Explicit initial and goal states**  
✓ **Two distinct search strategies** with different optimizations  
✓ **Guaranteed completeness** for both agents  
✓ **Measurable performance metrics** for comparison  

The system exemplifies how production systems enable AI agents to reason about and solve problems through systematic state space exploration.
