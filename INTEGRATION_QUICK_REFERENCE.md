# Integration Quick Reference Guide

## System Architecture Map

```
┌─────────────────────────────────────────────────────────────────┐
│                     USER INTERFACE (HTML/CSS)                    │
│  ┌─────────────┬──────────────┬──────────┬──────────────────┐   │
│  │   System    │    Agent     │Environment│    Results      │   │
│  │ Definition  │ Descriptions │ Simulator │ & Comparison    │   │
│  └─────────────┴──────────────┴──────────┴──────────────────┘   │
└────────────────────────────────┬────────────────────────────────┘
                                 │
                          Event Listeners
                                 │
┌────────────────────────────────▼────────────────────────────────┐
│              APPLICATION LOGIC (JavaScript - script.js)          │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  Integration Functions & State Management                │   │
│  │  - runGoalAgent()                                        │   │
│  │  - runUtilityAgent()                                     │   │
│  │  - updateResults()                                       │   │
│  │  - validateIntegration()                                 │   │
│  └────────┬───────────────────────────────────────────┬─────┘   │
│           │                                           │          │
├───────────▼────────────────┬──────────────────────────▼──────────┤
│                            │                                     │
│   AGENTS                   │   SUPPORT SYSTEMS                   │
│   ┌────────────────────┐   │   ┌──────────────────────────┐     │
│   │ GoalBasedAgent     │   │   │ RouteGraph (Environment) │     │
│   │ ├─ findPath()      │   │   │ ├─ nodes                │     │
│   │ ├─ calculateMetrics│   │   │ ├─ baseEdges           │     │
│   │ └─ decisionTrace   │   │   │ ├─ environment         │     │
│   └────────────────────┘   │   │ ├─ getNeighbors()      │     │
│                            │   │ ├─ evaluatePath()      │     │
│   ┌────────────────────┐   │   │ ├─ applyConditions()   │     │
│   │UtilityBasedAgent   │   │   │ └─ getProductionRules()│     │
│   │ ├─ findPath()      │   │   └──────────────────────────┘     │
│   │ ├─ enumerateRoutes │   │                                     │
│   │ ├─ utility()       │   │   ┌──────────────────────────┐     │
│   │ └─ decisionTrace   │   │   │PerformanceMeasure System│     │
│   └────────────────────┘   │   │ ├─ record()             │     │
│                            │   │ ├─ compare()            │     │
│                            │   │ └─ records              │     │
│                            │   └──────────────────────────┘     │
│                            │                                     │
│                            │   ┌──────────────────────────┐     │
│                            │   │VisualizationManager      │     │
│                            │   │ ├─ draw()                │     │
│                            │   │ ├─ setupCanvas()         │     │
│                            │   │ └─ isEdgeInPath()        │     │
│                            │   └──────────────────────────┘     │
└────────────────────────────┴──────────────────────────────────────┘
```

## Key Integration Points

### 1. State Object (Line 624)
**Central hub for all application state**

```javascript
const state = {
    graph: new RouteGraph(),              // Environment
    initialState: 'A',                    // Starting node
    goalState: 'F',                       // Destination node
    visualization: null,                  // Canvas manager
    goalAgentResult: null,                // Last goal agent result
    utilityAgentResult: null,             // Last utility agent result
    performance: new PerformanceMeasureSystem()
};
```

**Usage**: All functions access and modify state object

### 2. Agent Execution Flow

#### Goal-Based Agent Flow
```javascript
runGoalAgent()
  ├─ new GoalBasedAgent(state.graph)
  ├─ agent.findPath(state.initialState, state.goalState)
  ├─ state.performance.record('goal', result)
  ├─ updateGoalResults(result)
  ├─ displayDecisionTrace('goal')
  ├─ state.visualization.draw(result.path, '#4caf50')
  └─ updateComparison()
```

#### Utility-Based Agent Flow
```javascript
runUtilityAgent()
  ├─ new UtilityBasedAgent(state.graph)
  ├─ agent.findPath(state.initialState, state.goalState)
  ├─ state.performance.record('utility', result)
  ├─ updateUtilityResults(result)
  ├─ displayDecisionTrace('utility')
  ├─ state.visualization.draw(result.path, '#764ba2')
  └─ updateComparison()
```

### 3. Environment Modification Flow

```javascript
applySimulationSettings()
  ├─ Get cost, time multipliers from UI
  ├─ Get blocked edges from checkboxes
  ├─ state.graph.applyEnvironmentConditions({...})
  ├─ state.graph.rebuildGraph()
  ├─ updateEnvironmentStatus()
  ├─ state.visualization.draw()
  └─ resetResultsUI()
```

### 4. Scenario Loading Flow

```javascript
applyScenario(scenarioName)
  ├─ clearSimulationSettings()
  ├─ Get scenario config
  ├─ Update UI inputs
  ├─ Apply multipliers
  ├─ Block edges
  ├─ applySimulationSettings()
  └─ Update scenario indicator
```

---

## Critical Methods & Their Contracts

### RouteGraph.getNeighbors(nodeId)
```javascript
// Input: Node ID (string)
// Output: Array of neighbor objects
// Example: [{to: 'B', distance: 4, cost: 10, time: 0.55}, ...]
```

### RouteGraph.evaluatePath(path)
```javascript
// Input: Array of node IDs (path)
// Output: Metrics object or null if invalid
// Example: {totalDistance: 11, totalCost: 28, totalTime: 1.55, pathLength: 4}
```

### Agent.findPath(initialState, goalState)
```javascript
// Input: Start node, goal node (strings)
// Output: Result object with path, metrics, decision trace
// Returns: {success, path, steps, totalDistance, totalCost, totalTime, ...}
```

### PerformanceMeasureSystem.compare()
```javascript
// Input: None (uses recorded results)
// Output: Comparison object with deltas
// Returns: {goal, utility, deltaCost, deltaTime, deltaSteps, deltaDistance}
```

### VisualizationManager.draw(highlightPath, color)
```javascript
// Input: Array of nodes to highlight, color string (optional)
// Output: Renders to canvas
// Example: draw(['A', 'B', 'D', 'F'], '#4caf50')
```

---

## UI Element ID Reference

### Result Display Elements
```javascript
// Goal Agent Results
#goal-status              // Status badge
#goal-path                // Path string
#goal-steps               // Number of steps
#goal-distance            // Total distance
#goal-cost                // Total cost
#goal-travel-time         // Travel time in hours
#goal-path-length         // Path length
#goal-explored            // Nodes explored
#goal-time                // Execution time (ms)
#goal-decision-trace      // Decision trace container

// Utility Agent Results
#utility-status           // Status badge
#utility-path             // Path string
#utility-steps            // Number of steps
#utility-distance         // Total distance
#utility-cost             // Total cost
#utility-travel-time      // Travel time in hours
#utility-path-length      // Path length
#utility-explored         // Nodes explored
#utility-time             // Execution time (ms)
#utility-score            // Utility score
#utility-decision-trace   // Decision trace container
```

### Control Elements
```javascript
#initial-node-select      // Starting node dropdown
#goal-node-select         // Destination node dropdown
#cost-multiplier          // Cost multiplier slider
#time-multiplier          // Time multiplier slider
#cost-multiplier-value    // Cost display value
#time-multiplier-value    // Time display value
#blocked-edges-list       // Blocked routes checkboxes
#graph-canvas             // Main visualization canvas
```

### System Info Elements
```javascript
#initial-state            // Display: starting node
#goal-state               // Display: destination node
#environment-status       // Display: current conditions
#rules-list               // Production rules list
#scenario-indicator       // Current scenario name
#comparison-content       // Comparison analysis
```

---

## Adding New Features

### Add a New Scenario
1. Modify `applyScenario()` function
2. Add to scenarios object:
   ```javascript
   customScenario: {
       name: 'Custom Scenario',
       initial: 'A',
       goal: 'F',
       costMult: 1.5,
       timeMult: 2,
       blocked: ['A-B']
   }
   ```
3. Add button in HTML:
   ```html
   <button class="btn btn-scenario" onclick="applyScenario('customScenario')">Custom</button>
   ```

### Modify Utility Weights
Update in UtilityBasedAgent constructor (line 262):
```javascript
constructor(graph, weights = { distance: 0.4, cost: 0.35, time: 0.25 })
//                                         ↑ Modify these values
```

### Add New Edge Attribute
1. Update RouteGraph baseEdges (line 28):
   ```javascript
   { from: 'A', to: 'B', distance: 4, cost: 10, time: 0.55, newAttr: 5 }
   ```
2. Update evaluatePath() to include new attribute
3. Update visualization to display new attribute

### Change Graph Structure
1. Update RouteGraph.nodes for new positions (line 15)
2. Update RouteGraph.baseEdges with new connections (line 28)
3. Rebuild visualization will handle automatically

---

## Debugging Tips

### Enable Console Logging
```javascript
// At top of script.js
const DEBUG = true;

// In functions:
if (DEBUG) console.log('Message', variable);
```

### Test Individual Components
```javascript
// In browser console
validateIntegration()                    // Run all tests
new GoalBasedAgent(state.graph).findPath('A', 'F')
new UtilityBasedAgent(state.graph).findPath('A', 'F')
state.graph.getNeighbors('A')
state.graph.getProductionRules()
```

### Inspect State
```javascript
console.log(state)                       // Full state
console.log(state.goalAgentResult)       // Last goal agent result
console.log(state.performance.records)   // All recorded metrics
console.log(state.graph.edges)           // Current edges
```

### Canvas Issues
```javascript
// Check canvas size
console.log('Canvas:', state.visualization.canvas.width, 'x', state.visualization.canvas.height)

// Redraw
state.visualization.draw()
```

---

## Performance Considerations

### Graph Size Scalability
- Current: 6 nodes, 8 edges → Excellent performance
- Scalable to: 50-100 nodes, 500+ edges → Still performant
- Bottleneck: UtilityBasedAgent alternative enumeration (exponential)

### Alternative Path Limit
- Current max depth: 8
- Adjustable in UtilityBasedAgent.findPath() parameter
- Reduce for faster execution on larger graphs

### Canvas Rendering
- Redraws on: Agent execution, environment change, window resize
- Optimized: Only full redraws needed (no incremental updates)

---

## Integration Status Summary

| Component | Status | Lines | Tested |
|-----------|--------|-------|--------|
| RouteGraph | ✅ Complete | 45-151 | ✅ Yes |
| GoalBasedAgent | ✅ Complete | 152-259 | ✅ Yes |
| UtilityBasedAgent | ✅ Complete | 260-388 | ✅ Yes |
| PerformanceMeasureSystem | ✅ Complete | 389-424 | ✅ Yes |
| VisualizationManager | ✅ Complete | 425-549 | ✅ Yes |
| Integration Validation | ✅ Complete | 624-730 | ✅ Yes |
| Event Handlers | ✅ Complete | 1030-1080 | ✅ Yes |
| UI Integration | ✅ Complete | index.html | ✅ Yes |

**Overall Status**: 🟢 **PRODUCTION READY**

---

*Quick Reference Guide - Route-Finding Production System*  
*Last Updated: April 21, 2026*
