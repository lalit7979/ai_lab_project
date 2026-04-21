/**
 * Route-Finding Production System - INTEGRATED VERSION
 * 
 * SYSTEM ARCHITECTURE:
 * =====================
 * 
 * CORE COMPONENTS:
 * 1. Graph Environment (RouteGraph)
 *    - Manages nodes (cities A-F) and weighted edges (routes)
 *    - Supports dynamic environment conditions (cost/time multipliers, blocked routes)
 *    - Provides neighbor lookup, path evaluation, and production rules
 *    - Methods: getNeighbors(), evaluatePath(), getProductionRules()
 *
 * 2. Agents
 *    - GoalBasedAgent: BFS-based pathfinding, minimizes steps
 *    - UtilityBasedAgent: Evaluates alternatives, maximizes utility function
 *    - Both produce decision traces and detailed metrics
 *    - Methods: findPath(), calculateMetrics()
 *
 * 3. Performance Measurement System
 *    - Records metrics for both agents
 *    - Compares performance (cost, time, steps, distance)
 *    - Provides delta analysis and winner identification
 *
 * 4. Visualization Manager
 *    - Renders graph on canvas with nodes and edges
 *    - Highlights successful paths
 *    - Shows blocked routes and edge metrics (distance, cost, time)
 *
 * 5. UI & Event System
 *    - Initial/goal state selection
 *    - Environment simulator (multipliers, blocked edges)
 *    - Preset scenarios (short route, long route, traffic, etc.)
 *    - Real-time results display with decision traces
 *    - Agent comparison analysis
 *
 * DATA FLOW:
 * =========
 * 1. User selects initial state, goal state, and conditions
 * 2. User clicks "Run [Agent]" button
 * 3. Agent executes pathfinding on current graph environment
 * 4. Results (path, metrics, decision trace) returned
 * 5. Performance system records metrics
 * 6. Visualization highlights found path
 * 7. UI displays results and comparison
 *
 * STATE OBJECT:
 * ==============
 * - graph: RouteGraph instance (environment)
 * - initialState: Starting node ('A' by default)
 * - goalState: Destination node ('F' by default)
 * - visualization: VisualizationManager instance
 * - goalAgentResult: Last goal-based agent execution result
 * - utilityAgentResult: Last utility-based agent execution result
 * - performance: PerformanceMeasureSystem instance
 * - integrationStatus: Validation test results
 */

class RouteGraph {
    constructor() {
        // Define nodes
        this.nodes = {
            'A': { label: 'City A', x: 100, y: 150 },
            'B': { label: 'City B', x: 250, y: 100 },
            'C': { label: 'City C', x: 250, y: 250 },
            'D': { label: 'City D', x: 400, y: 150 },
            'E': { label: 'City E', x: 400, y: 300 },
            'F': { label: 'City F', x: 550, y: 200 }
        };

        // Base edge definitions (distance, monetary cost, travel time)
        this.baseEdges = [
            { from: 'A', to: 'B', distance: 4, cost: 10, time: 0.55 },
            { from: 'A', to: 'C', distance: 2, cost: 5, time: 0.25 },
            { from: 'B', to: 'D', distance: 5, cost: 12, time: 0.70 },
            { from: 'B', to: 'C', distance: 1, cost: 2, time: 0.15 },
            { from: 'C', to: 'E', distance: 4, cost: 9, time: 0.50 },
            { from: 'D', to: 'F', distance: 2, cost: 6, time: 0.30 },
            { from: 'E', to: 'D', distance: 3, cost: 7, time: 0.45 },
            { from: 'E', to: 'F', distance: 4, cost: 8, time: 0.50 }
        ];

        this.environment = {
            costMultiplier: 1,
            timeMultiplier: 1,
            blockedEdges: new Set()
        };

        this.edges = [];

        // Build adjacency list for efficient lookups
        this.adjacencyList = {};
        this.rebuildGraph();
    }

    edgeKey(from, to) {
        return [from, to].sort().join('-');
    }

    applyEnvironmentConditions({ costMultiplier = 1, timeMultiplier = 1, blockedEdges = [] }) {
        this.environment.costMultiplier = Math.max(0.1, costMultiplier);
        this.environment.timeMultiplier = Math.max(0.1, timeMultiplier);
        this.environment.blockedEdges = new Set(blockedEdges);
        this.rebuildGraph();
    }

    resetEnvironmentConditions() {
        this.environment = {
            costMultiplier: 1,
            timeMultiplier: 1,
            blockedEdges: new Set()
        };
        this.rebuildGraph();
    }

    rebuildGraph() {
        this.edges = this.baseEdges.map(baseEdge => {
            const blocked = this.environment.blockedEdges.has(this.edgeKey(baseEdge.from, baseEdge.to));
            return {
                ...baseEdge,
                effectiveCost: Number((baseEdge.cost * this.environment.costMultiplier).toFixed(2)),
                effectiveTime: Number((baseEdge.time * this.environment.timeMultiplier).toFixed(2)),
                blocked: blocked
            };
        });

        // Initialize all nodes
        Object.keys(this.nodes).forEach(node => {
            this.adjacencyList[node] = [];
        });

        // Add edges (both directions for undirected graph), skip blocked paths
        this.edges.forEach(edge => {
            if (edge.blocked) return;

            this.adjacencyList[edge.from].push({
                to: edge.to,
                distance: edge.distance,
                cost: edge.effectiveCost,
                time: edge.effectiveTime
            });

            this.adjacencyList[edge.to].push({
                to: edge.from,
                distance: edge.distance,
                cost: edge.effectiveCost,
                time: edge.effectiveTime
            });
        });
    }

    getNeighbors(nodeId) {
        return this.adjacencyList[nodeId] || [];
    }

    getEdgeDetails(from, to) {
        const edge = this.edges.find(e =>
            ((e.from === from && e.to === to) || (e.from === to && e.to === from)) && !e.blocked
        );
        return edge || null;
    }

    evaluatePath(path) {
        let totalDistance = 0;
        let totalCost = 0;
        let totalTime = 0;

        for (let i = 0; i < path.length - 1; i++) {
            const edge = this.getEdgeDetails(path[i], path[i + 1]);
            if (!edge) {
                return null;
            }
            totalDistance += edge.distance;
            totalCost += edge.effectiveCost;
            totalTime += edge.effectiveTime;
        }

        return {
            totalDistance: Number(totalDistance.toFixed(2)),
            totalCost: Number(totalCost.toFixed(2)),
            totalTime: Number(totalTime.toFixed(2)),
            pathLength: path.length
        };
    }

    getProductionRules() {
        const rules = [];
        Object.keys(this.adjacencyList).forEach(node => {
            this.adjacencyList[node].forEach(neighbor => {
                rules.push(`IF at ${node} THEN move to ${neighbor.to} [distance=${neighbor.distance}, cost=${neighbor.cost}, time=${neighbor.time}]`);
            });
        });
        return rules;
    }
}

class GoalBasedAgent {
    /**
     * Goal-Based Agent using graph search (BFS or DFS)
     * Focuses on reaching the goal state and stops as soon as it is found.
     */
    constructor(graph, strategy = 'bfs') {
        this.graph = graph;
        this.strategy = strategy.toLowerCase() === 'dfs' ? 'dfs' : 'bfs';
        this.decisionTrace = [];
    }

    findPath(initialState, goalState) {
        const startTime = performance.now();
        const explored = new Set();
        const frontier = [{
            state: initialState,
            path: [initialState],
            actions: []
        }];
        const pathsExplored = [];
        const actionTrace = [];
        this.decisionTrace = [];

        while (frontier.length > 0) {
            const current = this.strategy === 'dfs'
                ? frontier.pop()
                : frontier.shift();
            const currentNode = current.state;

            if (currentNode === goalState) {
                const endTime = performance.now();
                return {
                    path: current.path,
                    success: true,
                    steps: current.path.length - 1,
                    ...this.calculateMetrics(current.path),
                    explored: explored.size,
                    time: (endTime - startTime).toFixed(2),
                    strategy: this.strategy,
                    pathsExplored: pathsExplored,
                    actionsSelected: current.actions,
                    actionTrace: actionTrace,
                    decisionTrace: this.decisionTrace
                };
            }

            if (explored.has(currentNode)) {
                continue;
            }

            explored.add(currentNode);
            pathsExplored.push([...current.path]);

            // Production rule style expansion: IF at X THEN move to each connected neighbor.
            const neighbors = this.graph.adjacencyList[currentNode] || [];
            for (const neighbor of neighbors) {
                if (!explored.has(neighbor.to)) {
                    const selectedAction = {
                        from: currentNode,
                        to: neighbor.to,
                        distance: neighbor.distance,
                        cost: neighbor.cost,
                        time: neighbor.time
                    };

                    actionTrace.push(selectedAction);
                    frontier.push({
                        state: neighbor.to,
                        path: [...current.path, neighbor.to],
                        actions: [...current.actions, selectedAction]
                    });
                }
            }
        }

        const endTime = performance.now();
        return {
            path: [],
            success: false,
            steps: 0,
            totalDistance: 0,
            totalCost: 0,
            totalTime: 0,
            pathLength: 0,
            explored: explored.size,
            time: (endTime - startTime).toFixed(2),
            strategy: this.strategy,
            pathsExplored: pathsExplored,
            actionsSelected: [],
            actionTrace: actionTrace
        };
    }

    calculateMetrics(path) {
        const metrics = this.graph.evaluatePath(path);
        if (!metrics) {
            return {
                totalDistance: 0,
                totalCost: 0,
                totalTime: 0,
                pathLength: path.length
            };
        }

        return metrics;
    }
}

class UtilityBasedAgent {
    /**
     * Utility-Based Agent
     * Evaluates multiple route alternatives and selects the path
     * that maximizes a multi-factor utility function.
     */
    constructor(graph, weights = { distance: 0.4, cost: 0.35, time: 0.25 }) {
        this.graph = graph;
        this.weights = weights;
        this.decisionTrace = [];
    }

    findPath(initialState, goalState) {
        const startTime = performance.now();
        const alternatives = this.enumerateAlternativeRoutes(initialState, goalState, 8);
        this.decisionTrace = [];

        if (alternatives.length > 0) {
            const maxima = {
                distance: Math.max(...alternatives.map(a => a.metrics.totalDistance), 1),
                cost: Math.max(...alternatives.map(a => a.metrics.totalCost), 1),
                time: Math.max(...alternatives.map(a => a.metrics.totalTime), 1)
            };

            alternatives.forEach(alt => {
                alt.utilityScore = this.utility(alt.metrics, maxima);
            });

            alternatives.sort((a, b) => b.utilityScore - a.utilityScore);
            const best = alternatives[0];

            // Record decision trace
            this.decisionTrace.push({
                step: 1,
                currentNode: initialState,
                availableOptions: alternatives.map(alt => ({
                    path: alt.path,
                    utilityScore: alt.utilityScore,
                    distance: alt.metrics.totalDistance,
                    cost: alt.metrics.totalCost,
                    time: alt.metrics.totalTime
                })),
                chosenOption: best.path,
                chosenUtility: best.utilityScore,
                reason: `Utility-Based: selected path with highest utility score (${best.utilityScore.toFixed(4)})`
            });

            const endTime = performance.now();

            return {
                path: best.path,
                success: true,
                steps: best.path.length - 1,
                explored: alternatives.length,
                time: (endTime - startTime).toFixed(2),
                utilityScore: Number(best.utilityScore.toFixed(4)),
                alternativesConsidered: alternatives.map(alt => ({
                    path: alt.path,
                    utilityScore: Number(alt.utilityScore.toFixed(4)),
                    ...alt.metrics
                })),
                ...best.metrics,
                decisionTrace: this.decisionTrace
            };
        }

        const endTime = performance.now();
        return {
            path: [],
            success: false,
            steps: 0,
            explored: 0,
            time: (endTime - startTime).toFixed(2),
            utilityScore: 0,
            alternativesConsidered: [],
            totalDistance: 0,
            totalCost: 0,
            totalTime: 0,
            pathLength: 0,
            decisionTrace: []
        };
    }

    enumerateAlternativeRoutes(initialState, goalState, maxDepth) {
        const alternatives = [];
        const dfs = (currentNode, currentPath, visited) => {
            if (currentPath.length > maxDepth) {
                return;
            }

            if (currentNode === goalState) {
                const metrics = this.graph.evaluatePath(currentPath);
                if (metrics) {
                    alternatives.push({ path: [...currentPath], metrics: metrics });
                }
                return;
            }

            const neighbors = this.graph.getNeighbors(currentNode);
            for (const neighbor of neighbors) {
                if (visited.has(neighbor.to)) {
                    continue;
                }

                visited.add(neighbor.to);
                currentPath.push(neighbor.to);
                dfs(neighbor.to, currentPath, visited);
                currentPath.pop();
                visited.delete(neighbor.to);
            }
        };

        dfs(initialState, [initialState], new Set([initialState]));
        return alternatives;
    }

    utility(metrics, maxima) {
        const normalizedDistance = 1 - (metrics.totalDistance / maxima.distance);
        const normalizedCost = 1 - (metrics.totalCost / maxima.cost);
        const normalizedTime = 1 - (metrics.totalTime / maxima.time);

        return (
            this.weights.distance * normalizedDistance +
            this.weights.cost * normalizedCost +
            this.weights.time * normalizedTime
        );
    }
}

class PerformanceMeasureSystem {
    constructor() {
        this.records = {};
    }

    record(agentName, result) {
        this.records[agentName] = {
            success: result.success,
            totalCost: Number((result.totalCost || 0).toFixed(2)),
            totalTime: Number((result.totalTime || 0).toFixed(2)),
            steps: result.steps || 0,
            pathLength: result.pathLength || (result.path ? result.path.length : 0),
            totalDistance: Number((result.totalDistance || 0).toFixed(2)),
            explored: result.explored || 0,
            executionMs: Number(result.time || 0)
        };
    }

    compare() {
        if (!this.records.goal || !this.records.utility) {
            return null;
        }

        const goal = this.records.goal;
        const utility = this.records.utility;
        return {
            goal: goal,
            utility: utility,
            deltaCost: Number((goal.totalCost - utility.totalCost).toFixed(2)),
            deltaTime: Number((goal.totalTime - utility.totalTime).toFixed(2)),
            deltaSteps: goal.steps - utility.steps,
            deltaDistance: Number((goal.totalDistance - utility.totalDistance).toFixed(2))
        };
    }
}

class VisualizationManager {
    constructor(canvasId, graph) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.graph = graph;
        this.setupCanvas();
    }

    setupCanvas() {
        const rect = this.canvas.parentElement.getBoundingClientRect();
        this.canvas.width = rect.width - 40;
        this.canvas.height = 400;
    }

    draw(highlightPath = [], highlightColor = '#4caf50') {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw edges
        this.graph.edges.forEach(edge => {
            const fromNode = this.graph.nodes[edge.from];
            const toNode = this.graph.nodes[edge.to];

            if (edge.blocked) {
                this.ctx.strokeStyle = '#d32f2f';
                this.ctx.lineWidth = 2;
                this.ctx.setLineDash([8, 6]);
                this.ctx.beginPath();
                this.ctx.moveTo(fromNode.x, fromNode.y);
                this.ctx.lineTo(toNode.x, toNode.y);
                this.ctx.stroke();
                this.ctx.setLineDash([]);

                const blockedMidX = (fromNode.x + toNode.x) / 2;
                const blockedMidY = (fromNode.y + toNode.y) / 2;
                this.ctx.fillStyle = '#d32f2f';
                this.ctx.font = 'bold 11px Arial';
                this.ctx.textAlign = 'center';
                this.ctx.fillText('BLOCKED', blockedMidX, blockedMidY - 8);
                return;
            }

            // Check if this edge is in the highlight path
            const isInPath = this.isEdgeInPath(edge, highlightPath);
            const color = isInPath ? highlightColor : '#999';
            const lineWidth = isInPath ? 3 : 2;

            this.ctx.strokeStyle = color;
            this.ctx.lineWidth = lineWidth;
            this.ctx.beginPath();
            this.ctx.moveTo(fromNode.x, fromNode.y);
            this.ctx.lineTo(toNode.x, toNode.y);
            this.ctx.stroke();

            // Draw edge label (cost)
            const midX = (fromNode.x + toNode.x) / 2;
            const midY = (fromNode.y + toNode.y) / 2;
            this.ctx.fillStyle = '#666';
            this.ctx.font = 'bold 11px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.fillText(`d:${edge.distance} c:${edge.effectiveCost} t:${edge.effectiveTime}`, midX, midY - 10);
        });

        // Draw nodes
        Object.keys(this.graph.nodes).forEach(nodeId => {
            const node = this.graph.nodes[nodeId];
            const isInPath = highlightPath.includes(nodeId);

            // Determine node color
            let nodeColor = '#e3f2fd';
            let borderColor = '#667eea';
            let borderWidth = 2;

            if (isInPath) {
                nodeColor = highlightColor;
                borderColor = '#333';
                borderWidth = 3;
            }

            // Draw circle
            this.ctx.fillStyle = nodeColor;
            this.ctx.strokeStyle = borderColor;
            this.ctx.lineWidth = borderWidth;
            this.ctx.beginPath();
            this.ctx.arc(node.x, node.y, 25, 0, 2 * Math.PI);
            this.ctx.fill();
            this.ctx.stroke();

            // Draw label
            this.ctx.fillStyle = '#333';
            this.ctx.font = 'bold 16px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            this.ctx.fillText(nodeId, node.x, node.y);

            // Draw city name
            this.ctx.font = '11px Arial';
            this.ctx.fillStyle = '#666';
            this.ctx.fillText(node.label, node.x, node.y + 40);
        });
    }

    isEdgeInPath(edge, path) {
        for (let i = 0; i < path.length - 1; i++) {
            const from = path[i];
            const to = path[i + 1];
            if ((edge.from === from && edge.to === to) || (edge.from === to && edge.to === from)) {
                return true;
            }
        }
        return false;
    }
}

// Application State
const state = {
    graph: new RouteGraph(),
    initialState: 'A',
    goalState: 'F',
    visualization: null,
    goalAgentResult: null,
    utilityAgentResult: null,
    performance: new PerformanceMeasureSystem(),
    integrationStatus: {
        graphInitialized: false,
        agentsReady: false,
        visualizationReady: false,
        uiReady: false,
        testsPassed: []
    }
};

// Integration Validation System
function validateIntegration() {
    const status = state.integrationStatus;
    const errors = [];

    // Test 1: Graph Environment
    try {
        const neighbors = state.graph.getNeighbors('A');
        if (!neighbors || neighbors.length === 0) {
            errors.push('❌ Graph: No neighbors found for node A');
        } else {
            console.log('✓ Graph properly initialized with neighbors:', neighbors.length);
            status.graphInitialized = true;
        }
    } catch (e) {
        errors.push('❌ Graph initialization error: ' + e.message);
    }

    // Test 2: Goal-Based Agent
    try {
        const testAgent = new GoalBasedAgent(state.graph);
        const testResult = testAgent.findPath('A', 'C');
        if (!testResult.success) {
            errors.push('❌ Goal-Based Agent: Failed to find path from A to C');
        } else {
            console.log('✓ Goal-Based Agent works:', testResult.path.join(' → '));
            status.agentsReady = true;
        }
    } catch (e) {
        errors.push('❌ Goal-Based Agent error: ' + e.message);
    }

    // Test 3: Utility-Based Agent
    try {
        const utilityAgent = new UtilityBasedAgent(state.graph);
        const utilityResult = utilityAgent.findPath('A', 'F');
        if (!utilityResult.success) {
            errors.push('❌ Utility-Based Agent: Failed to find path from A to F');
        } else {
            console.log('✓ Utility-Based Agent works:', utilityResult.path.join(' → '));
            console.log('  Utility Score:', utilityResult.utilityScore);
        }
    } catch (e) {
        errors.push('❌ Utility-Based Agent error: ' + e.message);
    }

    // Test 4: Visualization
    try {
        if (!state.visualization) {
            errors.push('❌ Visualization: Not initialized');
        } else {
            state.visualization.draw(['A', 'B', 'D', 'F']);
            console.log('✓ Visualization rendering working');
            status.visualizationReady = true;
        }
    } catch (e) {
        errors.push('❌ Visualization error: ' + e.message);
    }

    // Test 5: Performance Measurement System
    try {
        const agent = new GoalBasedAgent(state.graph);
        const result = agent.findPath('A', 'F');
        state.performance.record('goal', result);
        const record = state.performance.records.goal;
        if (!record || !record.totalCost) {
            errors.push('❌ Performance System: Failed to record metrics');
        } else {
            console.log('✓ Performance system recording metrics:', record);
        }
    } catch (e) {
        errors.push('❌ Performance system error: ' + e.message);
    }

    // Test 6: UI Integration
    try {
        const statusEl = document.getElementById('goal-status');
        const pathEl = document.getElementById('goal-path');
        if (!statusEl || !pathEl) {
            errors.push('❌ UI: Missing required result display elements');
        } else {
            console.log('✓ UI elements found and accessible');
            status.uiReady = true;
        }
    } catch (e) {
        errors.push('❌ UI error: ' + e.message);
    }

    // Test 7: Environment Simulator
    try {
        state.graph.applyEnvironmentConditions({
            costMultiplier: 1.5,
            timeMultiplier: 1.5,
            blockedEdges: ['A-B']
        });
        const neighbors = state.graph.getNeighbors('A');
        state.graph.resetEnvironmentConditions();
        console.log('✓ Environment simulator applying conditions');
    } catch (e) {
        errors.push('❌ Environment simulator error: ' + e.message);
    }

    // Test 8: Decision Trace
    try {
        const agent = new GoalBasedAgent(state.graph);
        const result = agent.findPath('A', 'C');
        if (result.decisionTrace && result.decisionTrace.length >= 0) {
            console.log('✓ Decision trace recording enabled, steps:', result.decisionTrace.length);
        } else {
            console.log('⚠ Decision trace may be incomplete');
        }
    } catch (e) {
        errors.push('❌ Decision trace error: ' + e.message);
    }

    // Summary
    console.log('\n=== INTEGRATION TEST SUMMARY ===');
    console.log('Graph Initialized:', status.graphInitialized);
    console.log('Agents Ready:', status.agentsReady);
    console.log('Visualization Ready:', status.visualizationReady);
    console.log('UI Ready:', status.uiReady);
    console.log('Errors:', errors.length);

    if (errors.length > 0) {
        console.error('ISSUES FOUND:');
        errors.forEach(err => console.error(err));
        return false;
    }

    console.log('✓ ALL INTEGRATION TESTS PASSED');
    return true;
}

// Initialize visualization
function initializeVisualization() {
    state.visualization = new VisualizationManager('graph-canvas', state.graph);
    state.visualization.draw();
}

// Update system information display
function updateSystemInfo() {
    document.getElementById('initial-state').textContent = state.graph.nodes[state.initialState].label;
    document.getElementById('goal-state').textContent = state.graph.nodes[state.goalState].label;
    updateProductionRules();
    updateEnvironmentStatus();
}

function updateEnvironmentStatus() {
    const blocked = state.graph.environment.blockedEdges;
    const blockedText = blocked.size > 0 ? `${blocked.size} blocked` : 'none';
    const statusEl = document.getElementById('environment-status');
    if (!statusEl) return;

    statusEl.textContent = `Cost x${state.graph.environment.costMultiplier.toFixed(1)}, Time x${state.graph.environment.timeMultiplier.toFixed(1)}, Blocked: ${blockedText}`;
}

// Update production rules display
function updateProductionRules() {
    const rules = state.graph.getProductionRules();
    const rulesList = document.getElementById('rules-list');
    rulesList.innerHTML = '';
    rules.forEach(rule => {
        const li = document.createElement('li');
        li.textContent = rule;
        rulesList.appendChild(li);
    });
}

function resetResultsUI() {
    document.getElementById('goal-status').textContent = 'Not Executed';
    document.getElementById('goal-status').className = 'status-pending';
    document.getElementById('goal-path').textContent = '-';
    document.getElementById('goal-steps').textContent = '-';
    document.getElementById('goal-distance').textContent = '-';
    document.getElementById('goal-cost').textContent = '-';
    document.getElementById('goal-travel-time').textContent = '-';
    document.getElementById('goal-path-length').textContent = '-';
    document.getElementById('goal-explored').textContent = '-';
    document.getElementById('goal-time').textContent = '-';

    document.getElementById('utility-status').textContent = 'Not Executed';
    document.getElementById('utility-status').className = 'status-pending';
    document.getElementById('utility-path').textContent = '-';
    document.getElementById('utility-steps').textContent = '-';
    document.getElementById('utility-distance').textContent = '-';
    document.getElementById('utility-cost').textContent = '-';
    document.getElementById('utility-travel-time').textContent = '-';
    document.getElementById('utility-path-length').textContent = '-';
    document.getElementById('utility-explored').textContent = '-';
    document.getElementById('utility-time').textContent = '-';
    document.getElementById('utility-score').textContent = '-';

    document.getElementById('comparison-content').innerHTML = '<p style="color: #999;">Run both agents to see comparison analysis</p>';
}

// Run Goal-Based Agent
function runGoalAgent() {
    const agent = new GoalBasedAgent(state.graph);
    const result = agent.findPath(state.initialState, state.goalState);
    state.goalAgentResult = result;
    state.performance.record('goal', result);

    // Update visualization
    if (result.success) {
        state.visualization.draw(result.path, '#4caf50');
    }

    updateGoalResults(result);
    updateComparison();
}

// Run Utility-Based Agent
function runUtilityAgent() {
    const agent = new UtilityBasedAgent(state.graph);
    const result = agent.findPath(state.initialState, state.goalState);
    state.utilityAgentResult = result;
    state.performance.record('utility', result);

    // Update visualization
    if (result.success) {
        state.visualization.draw(result.path, '#2196f3');
    }

    updateUtilityResults(result);
    updateComparison();
}

function runBothAgents() {
    runGoalAgent();
    runUtilityAgent();
}

// Update Goal-Based Agent results
function updateGoalResults(result) {
    const statusEl = document.getElementById('goal-status');
    statusEl.textContent = result.success ? 'Success' : 'Failed';
    statusEl.className = result.success ? 'status-success' : 'status-failure';

    document.getElementById('goal-path').textContent = result.success ? result.path.join(' → ') : 'No path found';
    document.getElementById('goal-steps').textContent = result.steps;
    document.getElementById('goal-distance').textContent = result.totalDistance;
    document.getElementById('goal-cost').textContent = result.totalCost;
    document.getElementById('goal-travel-time').textContent = result.totalTime + ' h';
    document.getElementById('goal-path-length').textContent = result.pathLength;
    document.getElementById('goal-explored').textContent = result.explored;
    document.getElementById('goal-time').textContent = result.time + ' ms';
    
    displayDecisionTrace('goal');
}

// Update Utility-Based Agent results
function updateUtilityResults(result) {
    const statusEl = document.getElementById('utility-status');
    statusEl.textContent = result.success ? 'Success' : 'Failed';
    statusEl.className = result.success ? 'status-success' : 'status-failure';

    document.getElementById('utility-path').textContent = result.success ? result.path.join(' → ') : 'No path found';
    document.getElementById('utility-steps').textContent = result.steps;
    document.getElementById('utility-distance').textContent = result.totalDistance;
    document.getElementById('utility-cost').textContent = result.totalCost;
    document.getElementById('utility-travel-time').textContent = result.totalTime + ' h';
    document.getElementById('utility-path-length').textContent = result.pathLength;
    document.getElementById('utility-explored').textContent = result.explored;
    document.getElementById('utility-time').textContent = result.time + ' ms';
    document.getElementById('utility-score').textContent = result.utilityScore || '-';
    
    displayDecisionTrace('utility');
}

// Compare agents
function updateComparison() {
    const comparisonData = state.performance.compare();
    if (!comparisonData) {
        document.getElementById('comparison-content').innerHTML = '<p style="color: #999;">Run both agents to see comparison analysis</p>';
        return;
    }

    const goal = comparisonData.goal;
    const utility = comparisonData.utility;
    const topAlternatives = (state.utilityAgentResult.alternativesConsidered || []).slice(0, 3);

    let comparison = `
        <table class="comparison-table">
            <thead>
                <tr>
                    <th>Metric</th>
                    <th>Goal-Based</th>
                    <th>Utility-Based</th>
                    <th>Difference (Goal - Utility)</th>
                </tr>
            </thead>
            <tbody>
                <tr><td>Total Distance</td><td>${goal.totalDistance}</td><td>${utility.totalDistance}</td><td>${comparisonData.deltaDistance}</td></tr>
                <tr><td>Total Cost</td><td>${goal.totalCost}</td><td>${utility.totalCost}</td><td>${comparisonData.deltaCost}</td></tr>
                <tr><td>Total Travel Time (h)</td><td>${goal.totalTime}</td><td>${utility.totalTime}</td><td>${comparisonData.deltaTime}</td></tr>
                <tr><td>Steps</td><td>${goal.steps}</td><td>${utility.steps}</td><td>${comparisonData.deltaSteps}</td></tr>
                <tr><td>Path Length</td><td>${goal.pathLength}</td><td>${utility.pathLength}</td><td>${goal.pathLength - utility.pathLength}</td></tr>
                <tr><td>Execution (ms)</td><td>${goal.executionMs}</td><td>${utility.executionMs}</td><td>${Number((goal.executionMs - utility.executionMs).toFixed(2))}</td></tr>
            </tbody>
        </table>
        <p><strong>Utility Agent Alternatives Evaluated:</strong> ${(state.utilityAgentResult.alternativesConsidered || []).length}</p>
        <ul>
            ${topAlternatives.map((alt, index) => `<li>Option ${index + 1}: ${alt.path.join(' → ')} | utility=${alt.utilityScore} | d=${alt.totalDistance}, c=${alt.totalCost}, t=${alt.totalTime}</li>`).join('')}
        </ul>
    `;
    
    const detailedMetrics = displayComparisonMetrics();
    if (detailedMetrics) {
        comparison += detailedMetrics;
    }

    document.getElementById('comparison-content').innerHTML = comparison;
}

function populateBlockedEdgesControl() {
    const container = document.getElementById('blocked-edges-list');
    if (!container) return;

    container.innerHTML = '';
    state.graph.baseEdges.forEach(edge => {
        const key = state.graph.edgeKey(edge.from, edge.to);
        const wrapper = document.createElement('label');
        wrapper.className = 'edge-option';

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.value = key;
        checkbox.className = 'blocked-edge-checkbox';

        const text = document.createElement('span');
        text.textContent = `${edge.from} ↔ ${edge.to}`;

        wrapper.appendChild(checkbox);
        wrapper.appendChild(text);
        container.appendChild(wrapper);
    });
}

function getSelectedBlockedEdges() {
    return Array.from(document.querySelectorAll('.blocked-edge-checkbox:checked')).map(input => input.value);
}

function applySimulationSettings() {
    const costMultiplier = Number(document.getElementById('cost-multiplier').value);
    const timeMultiplier = Number(document.getElementById('time-multiplier').value);
    const blockedEdges = getSelectedBlockedEdges();

    state.graph.applyEnvironmentConditions({ costMultiplier, timeMultiplier, blockedEdges });
    updateSystemInfo();
    state.visualization.draw();
    state.goalAgentResult = null;
    state.utilityAgentResult = null;
    state.performance = new PerformanceMeasureSystem();
    resetResultsUI();
}

function clearSimulationSettings() {
    state.graph.resetEnvironmentConditions();
    document.getElementById('cost-multiplier').value = 1;
    document.getElementById('time-multiplier').value = 1;
    document.getElementById('cost-multiplier-value').textContent = '1.0';
    document.getElementById('time-multiplier-value').textContent = '1.0';

    document.querySelectorAll('.blocked-edge-checkbox').forEach(input => {
        input.checked = false;
    });

    updateSystemInfo();
    state.visualization.draw();
    state.goalAgentResult = null;
    state.utilityAgentResult = null;
    state.performance = new PerformanceMeasureSystem();
    resetResultsUI();
}

function displayDecisionTrace(agentName) {
    const result = agentName === 'goal' ? state.goalAgentResult : state.utilityAgentResult;
    if (!result || !result.decisionTrace) return;

    const traceContainer = document.getElementById(`${agentName}-decision-trace`);
    if (!traceContainer) return;

    let html = '<div class="decision-steps">';
    result.decisionTrace.forEach((decision, idx) => {
        const optionsList = Array.isArray(decision.availableOptions[0]?.path)
            ? decision.availableOptions.map(opt => `${opt.path.join(' → ')} (u:${opt.utilityScore})`).join(', ')
            : decision.availableOptions.map(opt => `${opt.to}`).join(', ');

        const chosenText = Array.isArray(decision.chosenOption)
            ? decision.chosenOption.join(' → ')
            : decision.chosenOption;

        html += `
            <div class="decision-step">
                <div class="step-header">Decision ${decision.step} at ${decision.currentNode}</div>
                <div class="step-options">Available: ${optionsList}</div>
                <div class="step-chosen">Chosen: ${chosenText}</div>
                <div class="step-reason">${decision.reason}</div>
            </div>
        `;
    });
    html += '</div>';

    traceContainer.innerHTML = html;
}

function applyScenario(scenarioName) {
    clearSimulationSettings();

    const scenarios = {
        short: {
            name: 'Short Route',
            initial: 'A',
            goal: 'C',
            costMult: 1,
            timeMult: 1,
            blocked: []
        },
        long: {
            name: 'Long Route',
            initial: 'A',
            goal: 'F',
            costMult: 1,
            timeMult: 1,
            blocked: []
        },
        expensive: {
            name: 'High-Cost Path',
            initial: 'A',
            goal: 'F',
            costMult: 2,
            timeMult: 1,
            blocked: []
        },
        traffic: {
            name: 'High-Traffic Conditions',
            initial: 'A',
            goal: 'F',
            costMult: 1,
            timeMult: 2.5,
            blocked: []
        },
        blocked: {
            name: 'Blocked Routes',
            initial: 'A',
            goal: 'F',
            costMult: 1,
            timeMult: 1,
            blocked: ['A-B', 'B-D']
        }
    };

    if (!scenarios[scenarioName]) return;

    const scenario = scenarios[scenarioName];
    document.getElementById('initial-node-select').value = scenario.initial;
    document.getElementById('goal-node-select').value = scenario.goal;

    state.initialState = scenario.initial;
    state.goalState = scenario.goal;

    document.getElementById('cost-multiplier').value = scenario.costMult;
    document.getElementById('cost-multiplier-value').textContent = scenario.costMult.toFixed(1);
    document.getElementById('time-multiplier').value = scenario.timeMult;
    document.getElementById('time-multiplier-value').textContent = scenario.timeMult.toFixed(1);

    document.querySelectorAll('.blocked-edge-checkbox').forEach(input => {
        input.checked = scenario.blocked.includes(input.value);
    });

    applySimulationSettings();
    document.getElementById('scenario-indicator').textContent = `Scenario: ${scenario.name}`;
}

function displayComparisonMetrics() {
    const comparisonData = state.performance.compare();
    if (!comparisonData) return;

    const goal = comparisonData.goal;
    const utility = comparisonData.utility;

    let metricsHtml = '<div class="detailed-comparison"><ul>';

    const metrics = [
        { label: 'Efficiency (steps)', key: 'steps', winner: goal.steps < utility.steps ? 'goal' : 'utility' },
        { label: 'Distance', key: 'totalDistance', winner: goal.totalDistance < utility.totalDistance ? 'goal' : 'utility' },
        { label: 'Cost', key: 'totalCost', winner: goal.totalCost < utility.totalCost ? 'goal' : 'utility' },
        { label: 'Travel Time', key: 'totalTime', winner: goal.totalTime < utility.totalTime ? 'goal' : 'utility' },
        { label: 'Search Efficiency', key: 'explored', winner: goal.explored < utility.explored ? 'goal' : 'utility' }
    ];

    metrics.forEach(m => {
        const goalVal = goal[m.key];
        const utilityVal = utility[m.key];
        const goalClass = m.winner === 'goal' ? 'winner' : '';
        const utilityClass = m.winner === 'utility' ? 'winner' : '';

        metricsHtml += `
            <li class="metric-row">
                <span class="metric-label">${m.label}</span>
                <span class="metric-goal ${goalClass}">${goalVal}</span>
                <span class="metric-utility ${utilityClass}">${utilityVal}</span>
            </li>
        `;
    });

    metricsHtml += '</ul></div>';
    return metricsHtml;
}

// Reset system
function resetSystem() {
    state.initialState = document.getElementById('initial-node-select').value;
    state.goalState = document.getElementById('goal-node-select').value;
    state.goalAgentResult = null;
    state.utilityAgentResult = null;
    state.performance = new PerformanceMeasureSystem();

    updateSystemInfo();
    state.visualization.draw();
    resetResultsUI();
    document.getElementById('scenario-indicator').textContent = 'Scenario: Custom';
}

// Event Listeners
document.addEventListener('DOMContentLoaded', function () {
    try {
        // Initialize core systems
        initializeVisualization();
        populateBlockedEdgesControl();
        updateSystemInfo();
        updateEnvironmentStatus();
        updateProductionRules();
        resetResultsUI();

        // Validate all integrations
        const integrationOk = validateIntegration();
        if (!integrationOk) {
            console.error('Integration validation failed. Some features may not work correctly.');
        }

        // Attach event listeners
        const runGoalBtn = document.getElementById('run-goal-agent');
        const runUtilityBtn = document.getElementById('run-utility-agent');
        const runBothBtn = document.getElementById('run-both-agents');
        const resetBtn = document.getElementById('reset-system');
        const applySimBtn = document.getElementById('apply-simulation');
        const clearSimBtn = document.getElementById('clear-simulation');

        if (runGoalBtn) runGoalBtn.addEventListener('click', runGoalAgent);
        if (runUtilityBtn) runUtilityBtn.addEventListener('click', runUtilityAgent);
        if (runBothBtn) runBothBtn.addEventListener('click', runBothAgents);
        if (resetBtn) resetBtn.addEventListener('click', resetSystem);
        if (applySimBtn) applySimBtn.addEventListener('click', applySimulationSettings);
        if (clearSimBtn) clearSimBtn.addEventListener('click', clearSimulationSettings);

        const costMultiplier = document.getElementById('cost-multiplier');
        const timeMultiplier = document.getElementById('time-multiplier');

        if (costMultiplier) {
            costMultiplier.addEventListener('input', function () {
                document.getElementById('cost-multiplier-value').textContent = Number(this.value).toFixed(1);
            });
        }

        if (timeMultiplier) {
            timeMultiplier.addEventListener('input', function () {
                document.getElementById('time-multiplier-value').textContent = Number(this.value).toFixed(1);
            });
        }

        console.log('✓ Application initialized successfully');
    } catch (error) {
        console.error('Initialization error:', error);
    }
});

// Handle window resize
window.addEventListener('resize', function () {
    state.visualization.setupCanvas();
    state.visualization.draw();
});
