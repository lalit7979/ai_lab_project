/**
 * Production Rules Examples and Demonstrations
 * 
 * Shows how to use the production rules system with the graph environment
 */

/**
 * Example 1: Basic Production Rules
 * Show all production rules for the route-finding system
 */
function demonstrateBasicRules() {
    const graph = createRouteFindingGraph();
    const formatter = new ProductionRulesFormatter();

    console.log('=== PRODUCTION RULES IN IF-THEN FORMAT ===\n');

    const rules = formatter.formatAllRules(graph);

    console.log(`Total Production Rules: ${rules.length}\n`);

    rules.forEach(rule => {
        console.log(`Rule ${rule.ruleNumber}:`);
        console.log(`  ${rule.ifPart}`);
        console.log(`  ${rule.thenPart}`);
        console.log(`  Metadata: Distance=${rule.metadata.distance}, Time=${rule.metadata.time}, Cost=${rule.metadata.monetaryCost}`);
        console.log();
    });

    return rules;
}

/**
 * Example 2: Rules for Specific State
 * Show what rules apply when at a specific node
 */
function demonstrateStateSpecificRules() {
    const graph = createRouteFindingGraph();
    const formatter = new ProductionRulesFormatter();

    const state = 'A';
    console.log(`\n=== APPLICABLE RULES WHEN AT STATE '${state}' ===\n`);

    const rules = formatter.formatRulesForState(graph, state);

    rules.forEach(rule => {
        console.log(`Condition: ${rule.condition}`);
        console.log(`Action: ${rule.action}`);
        console.log(`Cost: ${rule.cost}`);
        console.log();
    });

    return rules;
}

/**
 * Example 3: Formal Logic Representation
 * Show rules in formal logic notation
 */
function demonstrateFormalRules() {
    const graph = createRouteFindingGraph();
    const formatter = new ProductionRulesFormatter();

    console.log('\n=== FORMAL LOGIC NOTATION ===\n');

    const rules = formatter.formatFormalRules(graph);

    rules.forEach(rule => {
        console.log(`${rule.id}: ${rule.rule}`);
        console.log(`     Informal: ${rule.informal}`);
        console.log();
    });

    return rules;
}

/**
 * Example 4: Production System in Action
 * Show how state transitions work using production rules
 */
function demonstrateStateLTransitions() {
    const graph = createRouteFindingGraph();
    const system = new ProductionSystem('A', graph);
    system.setGoal('F');

    // Add traversal rules
    const rules = createAllTraversalRules(graph);
    rules.forEach(rule => system.addRule(rule));

    console.log('\n=== STATE TRANSITIONS USING PRODUCTION RULES ===\n');
    console.log('Initial State: A');
    console.log('Goal State: F\n');

    // Step 1: Show applicable rules at A
    console.log('--- Step 1: At State A ---');
    console.log(`Current State: ${system.stateManager.currentState}`);
    const applicableRules = system.getApplicableRules();
    console.log(`Applicable Rules: ${applicableRules.map(r => r.id).join(', ')}`);

    const possibleActions = system.getPossibleActions();
    console.log(`\nPossible Actions from A:`);
    possibleActions.forEach(action => {
        console.log(`  - Move to ${action.toState} with cost ${action.cost}`);
    });

    // Step 2: Execute an action
    console.log('\n--- Step 2: Execute Action ---');
    const actionToA = possibleActions.find(a => a.toState === 'C');
    console.log(`Execute action: Move A → C (cost: ${actionToA.cost})`);
    const result = system.executeAction(actionToA);
    console.log(`New State: ${result.currentState}`);
    console.log(`Total Cost: ${result.totalCost}`);

    // Step 3: Show new applicable rules
    console.log('\n--- Step 3: At New State C ---');
    console.log(`Current State: ${system.stateManager.currentState}`);
    const newApplicableRules = system.getApplicableRules();
    console.log(`Applicable Rules: ${newApplicableRules.map(r => r.id).join(', ')}`);

    const newPossibleActions = system.getPossibleActions();
    console.log(`\nPossible Actions from C:`);
    newPossibleActions.forEach(action => {
        console.log(`  - Move to ${action.toState} with cost ${action.cost}`);
    });

    // Show state history
    console.log('\n--- State History ---');
    console.log(`Path: ${system.stateManager.getPath().join(' → ')}`);
    console.log(`Steps: ${system.stateManager.stepCount}`);
    console.log(`Total Cost: ${system.stateManager.totalCost}`);

    return system;
}

/**
 * Example 5: Complete Path Finding Using Production Rules
 * Find path from A to F applying rules step by step
 */
function demonstrateCompletePathFinding() {
    const graph = createRouteFindingGraph();
    const agent = new ProductionRuleAgent(graph, 'bfs');

    console.log('\n=== COMPLETE PATH FINDING USING PRODUCTION RULES ===\n');

    const result = agent.findPath('A', 'F');

    console.log(`Initial State: A`);
    console.log(`Goal State: F`);
    console.log(`\nPath Found: ${result.path.join(' → ')}`);
    console.log(`Success: ${result.success}`);
    console.log(`Number of Steps: ${result.steps}`);
    console.log(`Rule Expansions: ${result.expansions}`);
    console.log(`Execution Time: ${result.time} ms`);

    // Show rules applied
    console.log(`\nRules Applied During Search:`);
    result.rulesApplied.forEach(rule => {
        console.log(`  - ${rule.id}: Applied ${rule.applicationCount} time(s)`);
    });

    return result;
}

/**
 * Example 6: Production Rules for Specific Node
 * Show all rules that apply when at node C
 */
function demonstrateRulesForNode() {
    const graph = createRouteFindingGraph();
    const agent = new ProductionRuleAgent(graph);

    const state = 'C';
    console.log(`\n=== PRODUCTION RULES FOR NODE ${state} ===\n`);

    const rules = agent.getRulesForState(state);

    rules.forEach(rule => {
        console.log(`Rule: ${rule.id}`);
        console.log(`Description: ${rule.description}`);
        console.log(`Condition: ${rule.condition}`);
        console.log(`Actions:`);
        rule.actions.forEach(action => {
            console.log(`  ${action.action}`);
        });
        console.log();
    });

    return rules;
}

/**
 * Example 7: State Manager Tracking
 * Show how state is updated after each action
 */
function demonstrateStateTracking() {
    const graph = createRouteFindingGraph();
    const stateManager = new StateManager('A');

    console.log('\n=== STATE MANAGER TRACKING ===\n');

    // Create actions
    const action1 = new Action('move_A_C', 'A', 'C', 2, { distance: 2 });
    const action2 = new Action('move_C_E', 'C', 'E', 4, { distance: 4 });
    const action3 = new Action('move_E_F', 'E', 'F', 4, { distance: 4 });

    console.log('Initial State:');
    console.log(`  Current: ${stateManager.currentState}`);
    console.log(`  Path: ${stateManager.getPath().join(' → ')}`);
    console.log(`  Total Cost: ${stateManager.totalCost}\n`);

    // Execute actions
    console.log('Executing Action 1: A → C');
    const result1 = stateManager.executeAction(action1);
    console.log(`  Result: ${result1.success ? 'Success' : 'Failed'}`);
    console.log(`  New State: ${stateManager.currentState}`);
    console.log(`  Path: ${stateManager.getPath().join(' → ')}`);
    console.log(`  Cost: ${result1.cost}, Total: ${stateManager.totalCost}\n`);

    console.log('Executing Action 2: C → E');
    const result2 = stateManager.executeAction(action2);
    console.log(`  Result: ${result2.success ? 'Success' : 'Failed'}`);
    console.log(`  New State: ${stateManager.currentState}`);
    console.log(`  Path: ${stateManager.getPath().join(' → ')}`);
    console.log(`  Cost: ${result2.cost}, Total: ${stateManager.totalCost}\n`);

    console.log('Executing Action 3: E → F');
    const result3 = stateManager.executeAction(action3);
    console.log(`  Result: ${result3.success ? 'Success' : 'Failed'}`);
    console.log(`  New State: ${stateManager.currentState}`);
    console.log(`  Path: ${stateManager.getPath().join(' → ')}`);
    console.log(`  Cost: ${result3.cost}, Total: ${stateManager.totalCost}\n`);

    // Show complete history
    const history = stateManager.getHistory();
    console.log('Complete History:');
    console.log(JSON.stringify(history, null, 2));

    return stateManager;
}

/**
 * Example 8: Production System Snapshots
 * Show the production system state at different points
 */
function demonstrateSystemSnapshots() {
    const graph = createRouteFindingGraph();
    const system = new ProductionSystem('A', graph);
    system.setGoal('F');

    const rules = createAllTraversalRules(graph);
    rules.forEach(rule => system.addRule(rule));

    console.log('\n=== PRODUCTION SYSTEM SNAPSHOTS ===\n');

    // Initial snapshot
    console.log('--- Initial Snapshot at State A ---');
    let snapshot = system.getStateSnapshot();
    console.log(JSON.stringify(snapshot, null, 2));

    // Execute an action
    const actions1 = system.getPossibleActions();
    const action1 = actions1.find(a => a.toState === 'C');
    system.executeAction(action1);

    console.log('\n--- After Moving to C ---');
    snapshot = system.getStateSnapshot();
    console.log(JSON.stringify(snapshot, null, 2));

    // Execute another action
    const actions2 = system.getPossibleActions();
    const action2 = actions2.find(a => a.toState === 'E');
    system.executeAction(action2);

    console.log('\n--- After Moving to E ---');
    snapshot = system.getStateSnapshot();
    console.log(JSON.stringify(snapshot, null, 2));

    return system;
}

/**
 * Example 9: Constraint Rules
 * Show how to apply constraint rules (avoid certain nodes)
 */
function demonstrateConstraintRules() {
    const graph = createRouteFindingGraph();
    const system = new ProductionSystem('A', graph);
    system.setGoal('F');

    console.log('\n=== CONSTRAINT-BASED PRODUCTION RULES ===\n');

    // Add standard traversal rules
    const traversalRules = createAllTraversalRules(graph);
    traversalRules.forEach(rule => system.addRule(rule));

    // Add constraint: avoid nodes B and D
    const constraintRule = createConstraintRule(
        'avoid_B_and_D',
        ['B', 'D']
    );
    system.addRule(constraintRule);

    console.log('Constraint: Avoid nodes B and D\n');

    // Get possible actions at different states
    const states = ['A', 'C', 'E'];

    states.forEach(state => {
        system.stateManager.currentState = state;
        console.log(`--- Possible Actions from ${state} ---`);

        const possibleActions = system.getPossibleActions();
        console.log(`Actions (without constraint): ${graph.getNode(state).getNeighbors().map(n => n.id).join(', ')}`);
        console.log(`Actions (with constraint): ${possibleActions.map(a => a.toState).join(', ')}`);
        console.log();
    });

    return system;
}

/**
 * Example 10: Production Rules with Different Metrics
 * Show rules that consider different edge attributes
 */
function demonstrateMultiMetricRules() {
    const graph = createRouteFindingGraph();

    console.log('\n=== MULTI-METRIC PRODUCTION RULES ===\n');

    const node = graph.getNode('A');
    console.log(`Rules from Node A with Different Metrics:\n`);

    const neighbors = node.getNeighbors();
    neighbors.forEach(neighbor => {
        const edge = node.getEdgeTo(neighbor.id);

        console.log(`IF current_state = A AND target = ${neighbor.id}`);
        console.log(`THEN move_to ${neighbor.id}`);
        console.log(`  - Distance metric: ${edge.distance} units`);
        console.log(`  - Time metric: ${edge.time} hours`);
        console.log(`  - Cost metric: $${edge.cost}`);
        console.log(`  - Terrain: ${edge.terrain}`);
        console.log();
    });

    return graph;
}

/**
 * Run all demonstrations
 */
function runAllDemonstrations() {
    console.log('╔════════════════════════════════════════════════════════════╗');
    console.log('║  PRODUCTION RULES SYSTEM - COMPREHENSIVE DEMONSTRATIONS  ║');
    console.log('╚════════════════════════════════════════════════════════════╝\n');

    demonstrateBasicRules();
    demonstrateStateSpecificRules();
    demonstrateFormalRules();
    demonstrateStateLTransitions();
    demonstrateCompletePathFinding();
    demonstrateRulesForNode();
    demonstrateStateTracking();
    demonstrateSystemSnapshots();
    demonstrateConstraintRules();
    demonstrateMultiMetricRules();

    console.log('\n╔════════════════════════════════════════════════════════════╗');
    console.log('║  ALL DEMONSTRATIONS COMPLETED                            ║');
    console.log('╚════════════════════════════════════════════════════════════╝');
}

/**
 * Export for use in other modules
 */
if (typeof window !== 'undefined') {
    window.productionRulesExamples = {
        demonstrateBasicRules,
        demonstrateStateSpecificRules,
        demonstrateFormalRules,
        demonstrateStateLTransitions,
        demonstrateCompletePathFinding,
        demonstrateRulesForNode,
        demonstrateStateTracking,
        demonstrateSystemSnapshots,
        demonstrateConstraintRules,
        demonstrateMultiMetricRules,
        runAllDemonstrations
    };
}

// Run in Node.js environment
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        demonstrateBasicRules,
        demonstrateStateSpecificRules,
        demonstrateFormalRules,
        demonstrateStateLTransitions,
        demonstrateCompletePathFinding,
        demonstrateRulesForNode,
        demonstrateStateTracking,
        demonstrateSystemSnapshots,
        demonstrateConstraintRules,
        demonstrateMultiMetricRules,
        runAllDemonstrations
    };
}
