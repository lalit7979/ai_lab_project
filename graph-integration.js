/**
 * Graph Environment Integration Guide
 * 
 * Shows how to integrate the advanced graph environment system
 * with the existing route-finding application.
 */

/**
 * ============================================================================
 * INTEGRATION PATTERN 1: Enhanced Agent with Graph Environment
 * ============================================================================
 */

class EnhancedGoalBasedAgent {
    /**
     * Goal-Based Agent using the advanced graph environment
     * Minimizes steps while having access to full graph analysis
     */
    constructor(graph) {
        this.graph = graph;
    }

    findPath(initialState, goalState) {
        const startTime = performance.now();
        
        // Use graph environment to find all possible paths
        const allPaths = this.graph.findAllPaths(initialState, goalState, 6);
        
        if (allPaths.length === 0) {
            const endTime = performance.now();
            return {
                path: [],
                success: false,
                steps: 0,
                distance: 0,
                explored: 0,
                time: (endTime - startTime).toFixed(2),
                pathsExplored: []
            };
        }

        // Filter for path with minimum steps (BFS behavior)
        const optimalBySteps = allPaths.reduce((min, path) =>
            path.length < min.length ? path : min
        );

        const evaluation = this.graph.evaluatePath(optimalBySteps);
        const endTime = performance.now();

        return {
            path: evaluation.path,
            success: true,
            steps: evaluation.steps,
            distance: evaluation.totalDistance,
            explored: allPaths.length,
            time: (endTime - startTime).toFixed(2),
            pathsExplored: allPaths
        };
    }

    /**
     * Analyze path efficiency
     */
    analyzePathEfficiency(path) {
        return this.graph.evaluatePath(path);
    }

    /**
     * Compare with alternative routes
     */
    findAlternatives(path, count = 3) {
        const start = path[0];
        const end = path[path.length - 1];
        const allPaths = this.graph.findAllPaths(start, end, path.length + 2);

        const evaluated = allPaths.map(p => ({
            path: p,
            ...this.graph.evaluatePath(p)
        }));

        evaluated.sort((a, b) => a.steps - b.steps);
        return evaluated.slice(0, count);
    }
}

class EnhancedUtilityBasedAgent {
    /**
     * Utility-Based Agent using the advanced graph environment
     * Minimizes distance/cost with multi-criteria support
     */
    constructor(graph) {
        this.graph = graph;
    }

    findPath(initialState, goalState, metric = 'distance') {
        const startTime = performance.now();

        // Use graph environment's optimized Dijkstra
        const result = this.graph.findShortestPath(initialState, goalState, metric);

        if (!result.found) {
            const endTime = performance.now();
            return {
                path: [],
                success: false,
                steps: 0,
                distance: 0,
                explored: 0,
                time: (endTime - startTime).toFixed(2),
                metric: metric
            };
        }

        const evaluation = this.graph.evaluatePath(result.path);
        const endTime = performance.now();

        return {
            path: evaluation.path,
            success: true,
            steps: evaluation.steps,
            distance: evaluation.totalDistance,
            explored: this.graph.nodes.size,
            time: (endTime - startTime).toFixed(2),
            metric: metric,
            totalTime: evaluation.totalTime,
            totalCost: evaluation.totalMonetaryCost
        };
    }

    /**
     * Find optimal path for multiple metrics
     */
    findOptimalForMetrics(initialState, goalState, metrics = ['distance', 'time', 'cost']) {
        const results = {};
        
        metrics.forEach(metric => {
            const result = this.graph.findShortestPath(initialState, goalState, metric);
            results[metric] = {
                path: result.path,
                cost: result.cost,
                evaluation: this.graph.evaluatePath(result.path)
            };
        });

        return results;
    }

    /**
     * Find path with weighted multi-criteria
     */
    findWeightedPath(initialState, goalState, weights = {}) {
        const allPaths = this.graph.findAllPaths(initialState, goalState, 6);
        
        if (allPaths.length === 0) {
            return { found: false };
        }

        // Evaluate each path with weighted criteria
        const evaluations = allPaths.map(path => ({
            path: path,
            evaluation: this.graph.evaluatePath(path, weights)
        }));

        // Sort by weighted cost
        evaluations.sort((a, b) => 
            a.evaluation.totalOptimizedCost - b.evaluation.totalOptimizedCost
        );

        return {
            found: true,
            path: evaluations[0].path,
            evaluation: evaluations[0].evaluation],
            alternatives: evaluations.slice(1, 4)
        };
    }
}

/**
 * ============================================================================
 * INTEGRATION PATTERN 2: Comparative Analysis System
 * ============================================================================
 */

class AgentComparator {
    /**
     * Compare goal-based and utility-based agents on same graph
     */
    constructor(graph) {
        this.graph = graph;
        this.goalAgent = new EnhancedGoalBasedAgent(graph);
        this.utilityAgent = new EnhancedUtilityBasedAgent(graph);
    }

    /**
     * Run both agents and compare results
     */
    compareAgents(initialState, goalState) {
        const goalResult = this.goalAgent.findPath(initialState, goalState);
        const utilityResult = this.utilityAgent.findPath(initialState, goalState, 'distance');

        return {
            goalBased: goalResult,
            utilityBased: utilityResult,
            comparison: {
                stepsDifference: goalResult.steps - utilityResult.steps,
                distanceDifference: goalResult.distance - utilityResult.distance,
                timeDifference: parseFloat(goalResult.time) - parseFloat(utilityResult.time),
                goalOptimal: goalResult.steps === utilityResult.steps,
                utilityOptimal: goalResult.distance === utilityResult.distance,
                bestBySteps: goalResult.steps < utilityResult.steps ? 'Goal-Based' : 'Utility-Based',
                bestByDistance: goalResult.distance < utilityResult.distance ? 'Goal-Based' : 'Utility-Based'
            }
        };
    }

    /**
     * Comprehensive scenario analysis
     */
    analyzeScenarios(initialState, goalState) {
        return {
            directComparison: this.compareAgents(initialState, goalState),
            
            goalBasedAnalysis: {
                path: this.goalAgent.findPath(initialState, goalState),
                alternatives: this.goalAgent.findAlternatives(
                    this.goalAgent.findPath(initialState, goalState).path,
                    3
                )
            },
            
            utilityBasedAnalysis: {
                byDistance: this.utilityAgent.findOptimalForMetrics(
                    initialState,
                    goalState,
                    ['distance']
                ),
                byTime: this.utilityAgent.findOptimalForMetrics(
                    initialState,
                    goalState,
                    ['time']
                ),
                byCost: this.utilityAgent.findOptimalForMetrics(
                    initialState,
                    goalState,
                    ['cost']
                )
            },

            balancedApproach: this.utilityAgent.findWeightedPath(
                initialState,
                goalState,
                { distance: 0.4, time: 0.3, cost: 0.3 }
            )
        };
    }
}

/**
 * ============================================================================
 * INTEGRATION PATTERN 3: Advanced Scenario Analyzer
 * ============================================================================
 */

class ScenarioAnalyzer {
    /**
     * Analyze route-finding under different constraints and preferences
     */
    constructor(graph) {
        this.graph = graph;
        this.evaluator = new PathEvaluator(graph);
    }

    /**
     * Analyze route for different user preferences
     */
    analyzeForPreferences(initialState, goalState, preferences) {
        const scenarios = [];

        // Scenario 1: Speed-focused traveler
        scenarios.push({
            name: 'Speed Traveler',
            priority: 'Minimize time',
            result: this.graph.findShortestPath(initialState, goalState, 'time'),
            weights: { time: 0.8, distance: 0.1, cost: 0.1 }
        });

        // Scenario 2: Budget-conscious traveler
        scenarios.push({
            name: 'Budget Traveler',
            priority: 'Minimize cost',
            result: this.graph.findShortestPath(initialState, goalState, 'cost'),
            weights: { cost: 0.8, distance: 0.1, time: 0.1 }
        });

        // Scenario 3: Eco-conscious traveler
        scenarios.push({
            name: 'Eco Traveler',
            priority: 'Minimize distance/emissions',
            result: this.graph.findShortestPath(initialState, goalState, 'distance'),
            weights: { distance: 0.7, time: 0.2, cost: 0.1 }
        });

        // Scenario 4: Balanced traveler
        scenarios.push({
            name: 'Balanced Traveler',
            priority: 'Balance all criteria',
            result: this.graph.findShortestPath(initialState, goalState, 'distance'),
            weights: { distance: 0.4, time: 0.3, cost: 0.3 }
        });

        // Evaluate each scenario
        return scenarios.map(scenario => ({
            ...scenario,
            evaluation: this.graph.evaluatePath(scenario.result.path, scenario.weights)
        }));
    }

    /**
     * Find best route within constraints
     */
    analyzeWithConstraints(initialState, goalState, constraints) {
        const result = this.graph.findPathWithConstraints(
            initialState,
            goalState,
            constraints
        );

        if (!result.valid) {
            return {
                feasible: false,
                error: result.error,
                constraints: constraints
            };
        }

        const evaluation = this.graph.evaluatePath(result.path);

        return {
            feasible: true,
            path: result.path,
            evaluation: evaluation,
            constraints: constraints,
            margin: {
                distanceRemaining: constraints.maxDistance - result.distance,
                timeRemaining: constraints.maxTime - result.time,
                costRemaining: constraints.maxCost - result.cost
            }
        };
    }

    /**
     * Comprehensive multi-scenario analysis
     */
    analyzeComprehensive(initialState, goalState) {
        return {
            availability: this.graph.hasPath(initialState, goalState),
            statistics: this.graph.getStatistics(),
            
            preferenceScenarios: this.analyzeForPreferences(initialState, goalState),
            
            constraintScenarios: [
                this.analyzeWithConstraints(initialState, goalState, {
                    maxDistance: 10,
                    maxTime: 1.5,
                    maxCost: 25
                }),
                this.analyzeWithConstraints(initialState, goalState, {
                    maxDistance: 8,
                    maxTime: 1.0,
                    maxCost: 15
                })
            ],
            
            allPaths: this.graph.findAllPaths(initialState, goalState, 6)
                .map(path => ({
                    path: path,
                    evaluation: this.graph.evaluatePath(path)
                }))
                .sort((a, b) => a.evaluation.steps - b.evaluation.steps)
        };
    }
}

/**
 * ============================================================================
 * INTEGRATION PATTERN 4: Real-Time Replanning System
 * ============================================================================
 */

class ReplanningSystem {
    /**
     * Dynamic replanning when conditions change
     */
    constructor(graph) {
        this.graph = graph;
        this.currentRoute = null;
        this.currentMetric = 'distance';
    }

    /**
     * Set initial route
     */
    planRoute(startNode, endNode, metric = 'distance') {
        this.currentRoute = {
            path: this.graph.findShortestPath(startNode, endNode, metric).path,
            metric: metric,
            evaluation: null
        };

        this.currentRoute.evaluation = this.graph.evaluatePath(
            this.currentRoute.path,
            metric
        );

        return this.currentRoute;
    }

    /**
     * Replan if edge becomes unavailable
     */
    handleBlockedEdge(fromNode, toNode) {
        // Mark edge as unavailable
        const edge = this.graph.getNode(fromNode).getEdgeTo(toNode);
        if (edge) edge.availability = false;

        // Find alternative route
        const currentEnd = this.currentRoute.path[this.currentRoute.path.length - 1];
        const currentStart = this.currentRoute.path[0];

        const newRoute = this.graph.findShortestPath(
            currentStart,
            currentEnd,
            this.currentMetric
        );

        this.currentRoute.path = newRoute.path;
        this.currentRoute.evaluation = this.graph.evaluatePath(newRoute.path);

        return {
            replanned: true,
            oldRoute: this.currentRoute.path,
            newRoute: newRoute.path,
            rationale: `Edge ${fromNode}-${toNode} blocked`
        };
    }

    /**
     * Replan if priorities change
     */
    changePriority(newMetric) {
        const currentEnd = this.currentRoute.path[this.currentRoute.path.length - 1];
        const currentStart = this.currentRoute.path[0];

        const newRoute = this.graph.findShortestPath(
            currentStart,
            currentEnd,
            newMetric
        );

        const oldRoute = this.currentRoute;
        this.currentRoute = {
            path: newRoute.path,
            metric: newMetric,
            evaluation: this.graph.evaluatePath(newRoute.path)
        };

        return {
            changed: !arraysEqual(oldRoute.path, newRoute.path),
            oldMetric: oldRoute.metric,
            newMetric: newMetric,
            oldRoute: oldRoute.path,
            newRoute: newRoute.path
        };
    }

    /**
     * Get current route info
     */
    getCurrentRouteInfo() {
        return {
            path: this.currentRoute.path,
            metric: this.currentRoute.metric,
            evaluation: this.currentRoute.evaluation
        };
    }
}

/**
 * ============================================================================
 * UTILITY FUNCTIONS
 * ============================================================================
 */

function arraysEqual(a, b) {
    return JSON.stringify(a) === JSON.stringify(b);
}

/**
 * Create enhanced route-finding system with graph environment
 */
function createEnhancedRouteFindingSystem() {
    const graph = createRouteFindingGraph();
    
    return {
        graph: graph,
        goalAgent: new EnhancedGoalBasedAgent(graph),
        utilityAgent: new EnhancedUtilityBasedAgent(graph),
        comparator: new AgentComparator(graph),
        analyzer: new ScenarioAnalyzer(graph),
        replanner: new ReplanningSystem(graph)
    };
}

/**
 * Example: Complete workflow
 */
function workflowExample() {
    const system = createEnhancedRouteFindingSystem();

    console.log('=== ENHANCED ROUTE-FINDING SYSTEM ===\n');

    // 1. Compare agents
    const comparison = system.comparator.compareAgents('A', 'F');
    console.log('Agent Comparison:');
    console.log(`  Goal-Based: ${comparison.goalBased.path.join(' → ')} (${comparison.goalBased.steps} steps, ${comparison.goalBased.distance} units)`);
    console.log(`  Utility-Based: ${comparison.utilityBased.path.join(' → ')} (${comparison.utilityBased.steps} steps, ${comparison.utilityBased.distance} units)`);

    // 2. Analyze scenarios
    const scenarios = system.analyzer.analyzeForPreferences('A', 'F');
    console.log('\n=== PREFERENCE SCENARIOS ===');
    scenarios.forEach(scenario => {
        console.log(`${scenario.name}: ${scenario.result.path.join(' → ')}`);
    });

    // 3. Plan with constraints
    const constrained = system.analyzer.analyzeWithConstraints('A', 'F', {
        maxDistance: 10,
        maxTime: 1.5,
        maxCost: 25
    });
    console.log(`\nConstrained Route: ${constrained.feasible ? 'Found' : 'Not Found'}`);
    if (constrained.feasible) {
        console.log(`  Path: ${constrained.path.join(' → ')}`);
    }
}

/**
 * Export for web integration
 */
if (typeof window !== 'undefined') {
    window.graphIntegration = {
        EnhancedGoalBasedAgent,
        EnhancedUtilityBasedAgent,
        AgentComparator,
        ScenarioAnalyzer,
        ReplanningSystem,
        createEnhancedRouteFindingSystem,
        workflowExample
    };
}

/**
 * Export for Node.js
 */
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        EnhancedGoalBasedAgent,
        EnhancedUtilityBasedAgent,
        AgentComparator,
        ScenarioAnalyzer,
        ReplanningSystem,
        createEnhancedRouteFindingSystem,
        workflowExample
    };
}
