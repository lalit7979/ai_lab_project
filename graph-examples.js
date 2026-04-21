/**
 * Graph Environment - Route-Finding Example Implementation
 * 
 * Demonstrates how to use the graph environment system for dynamic path evaluation
 * in the route-finding AI system.
 */

/**
 * Initialize a sample route-finding graph with the 6-city network
 * @returns {Graph} Configured graph instance
 */
function createRouteFindingGraph() {
    const graph = new Graph(false);  // Undirected graph
    graph.metadata.description = 'Route-Finding Transportation Network';

    // Define nodes (cities)
    const nodes = [
        new Node('A', 'City A', 100, 150, { population: 50000, type: 'urban' }),
        new Node('B', 'City B', 250, 100, { population: 75000, type: 'urban' }),
        new Node('C', 'City C', 250, 250, { population: 30000, type: 'town' }),
        new Node('D', 'City D', 400, 150, { population: 60000, type: 'urban' }),
        new Node('E', 'City E', 400, 300, { population: 40000, type: 'town' }),
        new Node('F', 'City F', 550, 200, { population: 85000, type: 'urban' })
    ];

    // Add nodes to graph
    nodes.forEach(node => graph.addNode(node));

    // Define edges with multiple attributes
    const edges = [
        // Route A-B: Highway, good conditions
        { from: 'A', to: 'B', distance: 4, time: 0.5, cost: 10, terrain: 'highway', trafficLevel: 3, difficulty: 1, speed: 80 },
        
        // Route A-C: Local road, scenic
        { from: 'A', to: 'C', distance: 2, time: 0.4, cost: 5, terrain: 'local_road', trafficLevel: 1, difficulty: 2, speed: 50 },
        
        // Route B-C: Country road, quick
        { from: 'B', to: 'C', distance: 1, time: 0.15, cost: 2, terrain: 'country_road', trafficLevel: 0, difficulty: 1, speed: 60 },
        
        // Route B-D: Highway, busy
        { from: 'B', to: 'D', distance: 5, time: 0.6, cost: 15, terrain: 'highway', trafficLevel: 7, difficulty: 1, speed: 85 },
        
        // Route C-E: Local road, hilly
        { from: 'C', to: 'E', distance: 4, time: 0.6, cost: 8, terrain: 'local_road', trafficLevel: 2, difficulty: 5, speed: 65 },
        
        // Route D-E: Mountain road, scenic but slow
        { from: 'D', to: 'E', distance: 3, time: 0.8, cost: 6, terrain: 'mountain_road', trafficLevel: 1, difficulty: 8, speed: 35 },
        
        // Route D-F: Highway, excellent
        { from: 'D', to: 'F', distance: 2, time: 0.25, cost: 5, terrain: 'highway', trafficLevel: 2, difficulty: 1, speed: 90 },
        
        // Route E-F: Mountain road, scenic
        { from: 'E', to: 'F', distance: 4, time: 0.9, cost: 8, terrain: 'mountain_road', trafficLevel: 0, difficulty: 7, speed: 40 }
    ];

    // Add edges to graph
    edges.forEach(edgeData => {
        graph.addEdge(edgeData.from, edgeData.to, edgeData);
    });

    return graph;
}

/**
 * Demonstrate path evaluation with different metrics
 */
function demonstratePathEvaluation() {
    const graph = createRouteFindingGraph();
    const evaluator = new PathEvaluator(graph);

    console.log('=== GRAPH STATISTICS ===');
    console.log(graph.getStatistics());
    console.log('\n');

    // Example paths to evaluate
    const paths = [
        ['A', 'B', 'D', 'F'],  // Favor highways
        ['A', 'C', 'E', 'F'],  // Shorter but scenic
        ['A', 'B', 'C', 'E', 'F'],  // Mixed approach
    ];

    console.log('=== EVALUATE PATHS ===');
    paths.forEach((path, index) => {
        console.log(`\nPath ${index + 1}: ${path.join(' → ')}`);
        const evaluation = graph.evaluatePath(path, 'distance');
        console.log(`  Valid: ${evaluation.valid}`);
        console.log(`  Steps: ${evaluation.steps}`);
        console.log(`  Distance: ${evaluation.totalDistance} units`);
        console.log(`  Time: ${evaluation.totalTime} hours`);
        console.log(`  Cost: $${evaluation.totalMonetaryCost}`);
    });
    console.log('\n');

    // Compare paths
    console.log('=== COMPARE PATHS BY DISTANCE ===');
    const comparison = graph.comparePaths(paths, 'distance');
    comparison.paths.forEach((p, i) => {
        console.log(`${i + 1}. ${p.path.join(' → ')} - Distance: ${p.totalDistance}, Cost: $${p.totalMonetaryCost}`);
    });
    console.log('\n');

    // Find optimal path
    console.log('=== FIND OPTIMAL PATHS ===');
    const start = 'A';
    const end = 'F';

    const optimalDistance = graph.findShortestPath(start, end, 'distance');
    console.log(`Optimal by Distance: ${optimalDistance.path.join(' → ')}`);
    console.log(`  Distance: ${optimalDistance.cost} units`);

    const optimalTime = graph.findShortestPath(start, end, 'time');
    console.log(`Optimal by Time: ${optimalTime.path.join(' → ')}`);
    console.log(`  Time: ${optimalTime.cost.toFixed(2)} hours`);

    const optimalCost = graph.findShortestPath(start, end, 'cost');
    console.log(`Optimal by Cost: ${optimalCost.path.join(' → ')}`);
    console.log(`  Cost: $${optimalCost.cost}`);
    console.log('\n');

    // Path efficiency analysis
    console.log('=== PATH EFFICIENCY ANALYSIS ===');
    paths.forEach((path, index) => {
        console.log(`\nPath ${index + 1}: ${path.join(' → ')}`);
        const efficiency = evaluator.evaluateEfficiency(path);
        console.log(`  Distance per Step: ${efficiency.efficiency.distancePerStep.toFixed(2)} units`);
        console.log(`  Time per Step: ${efficiency.efficiency.timePerStep.toFixed(2)} hours`);
        console.log(`  Cost per Step: $${efficiency.efficiency.costPerStep.toFixed(2)}`);
    });
    console.log('\n');

    // Path with constraints
    console.log('=== FIND PATH WITH CONSTRAINTS ===');
    const constraints = {
        maxDistance: 10,
        maxTime: 1.5,
        maxCost: 20
    };
    console.log(`Constraints: Max Distance=${constraints.maxDistance}, Max Time=${constraints.maxTime}, Max Cost=$${constraints.maxCost}`);
    const constrainedPath = graph.findPathWithConstraints('A', 'F', constraints);
    if (constrainedPath.valid) {
        console.log(`Found Path: ${constrainedPath.path.join(' → ')}`);
        console.log(`  Distance: ${constrainedPath.distance}`);
        console.log(`  Time: ${constrainedPath.time.toFixed(2)} hours`);
        console.log(`  Cost: $${constrainedPath.cost}`);
    } else {
        console.log(`No path found: ${constrainedPath.error}`);
    }
    console.log('\n');

    // All paths analysis
    console.log('=== ALL PATHS FROM A TO F ===');
    const allPaths = graph.findAllPaths('A', 'F', 5);
    console.log(`Total paths found: ${allPaths.length}`);
    allPaths.slice(0, 5).forEach((path, index) => {
        const eval = graph.evaluatePath(path);
        console.log(`${index + 1}. ${path.join(' → ')} (Distance: ${eval.totalDistance}, Cost: $${eval.totalMonetaryCost})`);
    });
    console.log('\n');

    return graph;
}

/**
 * Dynamic metric comparison
 */
function demonstrateMetricComparison() {
    const graph = createRouteFindingGraph();

    console.log('=== DYNAMIC METRIC COMPARISON ===\n');

    const path = ['A', 'C', 'E', 'F'];
    console.log(`Evaluating Path: ${path.join(' → ')}\n`);

    // Single metric evaluations
    const byDistance = graph.evaluatePath(path, 'distance');
    console.log(`By Distance: ${byDistance.totalDistance} units`);

    const byTime = graph.evaluatePath(path, 'time');
    console.log(`By Time: ${byTime.totalTime.toFixed(2)} hours`);

    const byCost = graph.evaluatePath(path, 'cost');
    console.log(`By Cost: $${byCost.totalMonetaryCost}`);

    // Weighted metric evaluation
    console.log('\n--- Weighted Multi-Metric Evaluation ---');
    
    const weights1 = { distance: 0.5, time: 0.3, cost: 0.2 };
    console.log(`\nWeights (Distance: 50%, Time: 30%, Cost: 20%):`);
    const weighted1 = graph.evaluatePath(path, weights1);
    console.log(`  Optimized Cost: ${weighted1.totalOptimizedCost.toFixed(2)}`);

    const weights2 = { distance: 0.3, time: 0.5, cost: 0.2 };
    console.log(`\nWeights (Distance: 30%, Time: 50%, Cost: 20%):`);
    const weighted2 = graph.evaluatePath(path, weights2);
    console.log(`  Optimized Cost: ${weighted2.totalOptimizedCost.toFixed(2)}`);

    const weights3 = { distance: 0.2, time: 0.2, cost: 0.6 };
    console.log(`\nWeights (Distance: 20%, Time: 20%, Cost: 60%):`);
    const weighted3 = graph.evaluatePath(path, weights3);
    console.log(`  Optimized Cost: ${weighted3.totalOptimizedCost.toFixed(2)}`);
}

/**
 * Agent-specific path evaluation
 */
function demonstrateAgentComparison() {
    const graph = createRouteFindingGraph();

    console.log('=== GOAL-BASED VS UTILITY-BASED AGENT PATHS ===\n');

    // Goal-Based Agent: Minimize steps (ignores distance)
    console.log('GOAL-BASED AGENT (BFS):');
    console.log('Priority: Minimum number of steps');
    const goalBasedPath = ['A', 'B', 'D', 'F'];  // 3 steps
    const goalEval = graph.evaluatePath(goalBasedPath);
    console.log(`Path: ${goalEval.path.join(' → ')}`);
    console.log(`  Steps: ${goalEval.steps}`);
    console.log(`  Distance: ${goalEval.totalDistance} units`);
    console.log(`  Time: ${goalEval.totalTime.toFixed(2)} hours`);
    console.log(`  Cost: $${goalEval.totalCost}`);

    // Utility-Based Agent: Minimize distance
    console.log('\nUTILITY-BASED AGENT (Dijkstra):');
    console.log('Priority: Minimum total distance');
    const utilityBasedPath = ['A', 'C', 'E', 'F'];  // 3 steps but shorter distance
    const utilEval = graph.evaluatePath(utilityBasedPath);
    console.log(`Path: ${utilEval.path.join(' → ')}`);
    console.log(`  Steps: ${utilEval.steps}`);
    console.log(`  Distance: ${utilEval.totalDistance} units`);
    console.log(`  Time: ${utilEval.totalTime.toFixed(2)} hours`);
    console.log(`  Cost: $${utilEval.totalCost}`);

    // Comparison
    console.log('\n--- COMPARISON ---');
    console.log(`Distance difference: ${(goalEval.totalDistance - utilEval.totalDistance)} units`);
    console.log(`Time difference: ${((goalEval.totalTime - utilEval.totalTime) * 60).toFixed(0)} minutes`);
    console.log(`Cost difference: $${(goalEval.totalCost - utilEval.totalCost)}`);
}

/**
 * Graph serialization example
 */
function demonstrateSerialization() {
    const graph = createRouteFindingGraph();

    console.log('=== GRAPH SERIALIZATION ===\n');

    // Serialize to JSON
    const jsonData = graph.toJSON();
    console.log('Serialized Graph (JSON):');
    console.log(JSON.stringify(jsonData, null, 2).substring(0, 500) + '...\n');

    // Deserialize from JSON
    const loadedGraph = Graph.fromJSON(jsonData);
    console.log('Deserialized Graph Statistics:');
    console.log(loadedGraph.getStatistics());
}

/**
 * Interactive example: Find best route for different preferences
 */
function demonstrateMultiCriteriaRouting() {
    const graph = createRouteFindingGraph();

    console.log('=== MULTI-CRITERIA ROUTING ===\n');

    const scenarios = [
        {
            name: 'Speed Demon (Fast Route)',
            metric: 'time',
            weights: { time: 0.8, distance: 0.2, cost: 0 }
        },
        {
            name: 'Budget Traveler (Cheap Route)',
            metric: 'cost',
            weights: { cost: 0.8, distance: 0.2, time: 0 }
        },
        {
            name: 'Eco-Conscious (Short Distance)',
            metric: 'distance',
            weights: { distance: 0.7, time: 0.2, cost: 0.1 }
        },
        {
            name: 'Balanced Traveler',
            metric: 'distance',
            weights: { distance: 0.4, time: 0.3, cost: 0.3 }
        }
    ];

    scenarios.forEach(scenario => {
        console.log(`\n${scenario.name}:`);
        const path = graph.findShortestPath('A', 'F', scenario.metric);
        if (path.found) {
            const eval = graph.evaluatePath(path.path, scenario.weights);
            console.log(`  Route: ${eval.path.join(' → ')}`);
            console.log(`  Distance: ${eval.totalDistance} units`);
            console.log(`  Time: ${eval.totalTime.toFixed(2)} hours`);
            console.log(`  Cost: $${eval.totalCost}`);
            console.log(`  Optimized Score: ${eval.totalOptimizedCost.toFixed(2)}`);
        }
    });
}

/**
 * Export functions for use in web interface
 */
if (typeof window !== 'undefined') {
    window.routeFindingExamples = {
        createGraph: createRouteFindingGraph,
        demonstratePathEvaluation,
        demonstrateMetricComparison,
        demonstrateAgentComparison,
        demonstrateMultiCriteriaRouting
    };
}

// Run examples if in Node.js environment
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        createRouteFindingGraph,
        demonstratePathEvaluation,
        demonstrateMetricComparison,
        demonstrateAgentComparison,
        demonstrateSerialization,
        demonstrateMultiCriteriaRouting
    };
}
