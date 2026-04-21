/**
 * Production Rules System for Route-Finding
 * 
 * Defines a formal production rule system with:
 * - IF current_state THEN possible_actions format
 * - State transitions and management
 * - Rule application and execution
 * - Rule tracking and history
 */

/**
 * Production Rule Class
 * Represents a single IF-THEN rule in the production system
 */
class ProductionRule {
    constructor(id, condition, actions, metadata = {}) {
        this.id = id;                           // Unique rule identifier
        this.condition = condition;             // IF condition function
        this.actions = actions;                 // Array of possible actions
        this.metadata = metadata;               // Description, priority, etc.
        this.applicationCount = 0;              // How many times rule was applied
    }

    /**
     * Check if this rule's condition matches the current state
     * @param {string} currentState - Current node
     * @param {Graph} graph - The graph environment
     * @returns {boolean}
     */
    isApplicable(currentState, graph) {
        try {
            return this.condition(currentState, graph);
        } catch (e) {
            console.error(`Error evaluating condition for rule ${this.id}:`, e);
            return false;
        }
    }

    /**
     * Apply this rule and return possible actions
     * @param {string} currentState - Current node
     * @param {Graph} graph - The graph environment
     * @returns {Array} Array of possible actions
     */
    apply(currentState, graph) {
        if (!this.isApplicable(currentState, graph)) {
            return [];
        }

        try {
            const applicableActions = this.actions.map(actionGenerator =>
                actionGenerator(currentState, graph)
            ).flat().filter(action => action !== null);

            this.applicationCount++;
            return applicableActions;
        } catch (e) {
            console.error(`Error applying rule ${this.id}:`, e);
            return [];
        }
    }

    /**
     * Serialize rule to JSON
     */
    toJSON() {
        return {
            id: this.id,
            metadata: this.metadata,
            applicationCount: this.applicationCount
        };
    }
}

/**
 * Action Class
 * Represents a single action that can be taken in the production system
 */
class Action {
    constructor(id, fromState, toState, cost = 1, metadata = {}) {
        this.id = id;                           // Unique action ID
        this.fromState = fromState;             // Source state (node)
        this.toState = toState;                 // Target state (node)
        this.cost = cost;                       // Cost of this action
        this.metadata = metadata;               // Additional info (time, terrain, etc.)
    }

    /**
     * Execute this action on a given state
     * @param {string} currentState - Current state
     * @returns {Object} Result {newState, cost, metadata}
     */
    execute(currentState) {
        if (currentState !== this.fromState) {
            return {
                success: false,
                error: `Cannot execute action ${this.id}: not at state ${this.fromState}`,
                currentState: currentState
            };
        }

        return {
            success: true,
            currentState: this.toState,
            previousState: this.fromState,
            cost: this.cost,
            metadata: this.metadata,
            actionId: this.id
        };
    }

    /**
     * Check if action is executable from given state
     */
    isExecutable(currentState) {
        return currentState === this.fromState;
    }

    /**
     * Serialize action to JSON
     */
    toJSON() {
        return {
            id: this.id,
            from: this.fromState,
            to: this.toState,
            cost: this.cost,
            metadata: this.metadata
        };
    }
}

/**
 * State Manager Class
 * Tracks current state and state history
 */
class StateManager {
    constructor(initialState) {
        this.currentState = initialState;
        this.previousState = null;
        this.stateHistory = [initialState];
        this.actionHistory = [];
        this.totalCost = 0;
        this.stepCount = 0;
    }

    /**
     * Execute an action and update state
     * @param {Action} action - Action to execute
     * @returns {Object} Execution result with new state
     */
    executeAction(action) {
        const result = action.execute(this.currentState);

        if (!result.success) {
            return result;
        }

        // Update state
        this.previousState = this.currentState;
        this.currentState = result.currentState;
        this.stateHistory.push(result.currentState);
        this.actionHistory.push({
            action: action.id,
            from: result.previousState,
            to: result.currentState,
            cost: result.cost,
            metadata: result.metadata,
            stepNumber: this.stepCount + 1
        });
        this.totalCost += result.cost;
        this.stepCount++;

        return {
            ...result,
            totalCost: this.totalCost,
            stepCount: this.stepCount
        };
    }

    /**
     * Get current state
     */
    getState() {
        return this.currentState;
    }

    /**
     * Get state history
     */
    getHistory() {
        return {
            states: this.stateHistory,
            actions: this.actionHistory,
            currentState: this.currentState,
            totalCost: this.totalCost,
            stepCount: this.stepCount
        };
    }

    /**
     * Reset to initial state
     */
    reset(initialState) {
        this.currentState = initialState;
        this.previousState = null;
        this.stateHistory = [initialState];
        this.actionHistory = [];
        this.totalCost = 0;
        this.stepCount = 0;
    }

    /**
     * Get path taken
     */
    getPath() {
        return this.stateHistory;
    }

    /**
     * Serialize to JSON
     */
    toJSON() {
        return {
            currentState: this.currentState,
            previousState: this.previousState,
            stateHistory: this.stateHistory,
            actionHistory: this.actionHistory,
            totalCost: this.totalCost,
            stepCount: this.stepCount
        };
    }
}

/**
 * Production System Class
 * Main production system engine with rules and state management
 */
class ProductionSystem {
    constructor(initialState, graph) {
        this.rules = [];                        // Array of production rules
        this.stateManager = new StateManager(initialState);
        this.graph = graph;                     // Graph environment
        this.goalState = null;                  // Target state
        this.executionLog = [];                 // Execution history
        this.ruleApplicationLog = [];           // Which rules were applied when
    }

    /**
     * Add a production rule to the system
     * @param {ProductionRule} rule
     */
    addRule(rule) {
        this.rules.push(rule);
    }

    /**
     * Set goal state
     * @param {string} goalState
     */
    setGoal(goalState) {
        this.goalState = goalState;
    }

    /**
     * Check if goal is reached
     * @returns {boolean}
     */
    isGoalReached() {
        return this.stateManager.currentState === this.goalState;
    }

    /**
     * Get all applicable rules for current state
     * @returns {Array} Array of applicable rules
     */
    getApplicableRules() {
        return this.rules.filter(rule =>
            rule.isApplicable(this.stateManager.currentState, this.graph)
        );
    }

    /**
     * Get all possible actions from current state
     * @returns {Array} Array of possible actions
     */
    getPossibleActions() {
        const applicableRules = this.getApplicableRules();
        const allActions = [];

        applicableRules.forEach(rule => {
            const actions = rule.apply(this.stateManager.currentState, this.graph);
            allActions.push(...actions);
        });

        return allActions;
    }

    /**
     * Apply a single rule (generate actions)
     * @param {ProductionRule} rule
     * @returns {Array} Possible actions from this rule
     */
    applyRule(rule) {
        return rule.apply(this.stateManager.currentState, this.graph);
    }

    /**
     * Execute a single action
     * @param {Action} action
     * @returns {Object} Result of action execution
     */
    executeAction(action) {
        const result = this.stateManager.executeAction(action);

        if (result.success) {
            this.executionLog.push({
                step: this.stateManager.stepCount,
                action: action.id,
                fromState: result.previousState,
                toState: result.currentState,
                cost: result.cost,
                goalReached: this.isGoalReached()
            });
        }

        return result;
    }

    /**
     * Get all rules and their status
     * @returns {Array} Rules with application info
     */
    getRuleStatus() {
        return this.rules.map(rule => ({
            id: rule.id,
            description: rule.metadata.description || 'No description',
            applicable: rule.isApplicable(this.stateManager.currentState, this.graph),
            timesApplied: rule.applicationCount
        }));
    }

    /**
     * Execute a sequence of actions
     * @param {Array} actions - Actions to execute in order
     * @returns {Object} Execution summary
     */
    executeSequence(actions) {
        const results = [];
        for (const action of actions) {
            const result = this.executeAction(action);
            results.push(result);

            if (!result.success || this.isGoalReached()) {
                break;
            }
        }

        return {
            results: results,
            finalState: this.stateManager.currentState,
            goalReached: this.isGoalReached(),
            totalSteps: this.stateManager.stepCount,
            totalCost: this.stateManager.totalCost,
            path: this.stateManager.getPath()
        };
    }

    /**
     * Get current state and applicable actions
     */
    getStateSnapshot() {
        return {
            currentState: this.stateManager.currentState,
            goalState: this.goalState,
            goalReached: this.isGoalReached(),
            applicableRules: this.getApplicableRules().map(r => r.id),
            possibleActions: this.getPossibleActions().map(a => ({
                id: a.id,
                to: a.toState,
                cost: a.cost
            })),
            stepCount: this.stateManager.stepCount,
            totalCost: this.stateManager.totalCost,
            path: this.stateManager.getPath()
        };
    }

    /**
     * Reset production system
     */
    reset(initialState) {
        this.stateManager.reset(initialState);
        this.executionLog = [];
        this.rules.forEach(rule => {
            rule.applicationCount = 0;
        });
    }

    /**
     * Get execution summary
     */
    getExecutionSummary() {
        return {
            initialState: this.stateManager.stateHistory[0],
            finalState: this.stateManager.currentState,
            goalState: this.goalState,
            goalReached: this.isGoalReached(),
            path: this.stateManager.getPath(),
            actionHistory: this.stateManager.actionHistory,
            totalSteps: this.stateManager.stepCount,
            totalCost: this.stateManager.totalCost,
            executionLog: this.executionLog
        };
    }

    /**
     * Serialize to JSON
     */
    toJSON() {
        return {
            rules: this.rules.map(r => r.toJSON()),
            stateManager: this.stateManager.toJSON(),
            goalState: this.goalState,
            executionLog: this.executionLog
        };
    }
}

/**
 * ============================================================================
 * FACTORY FUNCTIONS FOR COMMON RULE TYPES
 * ============================================================================
 */

/**
 * Create a standard node traversal rule
 * IF at node X THEN can move to any connected node
 * @param {string} nodeId - The node this rule applies to
 * @param {Graph} graph - The graph environment
 * @returns {ProductionRule}
 */
function createNodeTraversalRule(nodeId, graph) {
    return new ProductionRule(
        `traverse_from_${nodeId}`,
        (currentState) => currentState === nodeId,
        [(currentState, graph) => {
            const node = graph.getNode(nodeId);
            if (!node) return [];

            const neighbors = node.getNeighbors();
            return neighbors.map(neighbor => {
                const edge = node.getEdgeTo(neighbor.id);
                return new Action(
                    `move_${nodeId}_to_${neighbor.id}`,
                    nodeId,
                    neighbor.id,
                    edge.distance,
                    {
                        distance: edge.distance,
                        time: edge.time,
                        cost: edge.cost,
                        terrain: edge.terrain
                    }
                );
            });
        }],
        {
            description: `Traversal rule for node ${nodeId}`,
            type: 'traversal',
            priority: 1
        }
    );
}

/**
 * Create traversal rules for all nodes in graph
 * @param {Graph} graph
 * @returns {Array} Array of production rules
 */
function createAllTraversalRules(graph) {
    const rules = [];
    const nodes = graph.getAllNodes();

    nodes.forEach(node => {
        const rule = createNodeTraversalRule(node.id, graph);
        rules.push(rule);
    });

    return rules;
}

/**
 * Create a conditional rule (only applies if condition is met)
 * @param {string} ruleId
 * @param {Function} condition - Function that checks condition
 * @param {Function} actionGenerator - Function that generates actions
 * @param {Object} metadata
 * @returns {ProductionRule}
 */
function createConditionalRule(ruleId, condition, actionGenerator, metadata = {}) {
    return new ProductionRule(
        ruleId,
        condition,
        [actionGenerator],
        {
            type: 'conditional',
            ...metadata
        }
    );
}

/**
 * Create a constraint rule (blocks certain actions)
 * Example: avoid high-traffic nodes
 * @param {string} ruleId
 * @param {Array} blockedNodes - Nodes to avoid
 * @returns {ProductionRule}
 */
function createConstraintRule(ruleId, blockedNodes) {
    return new ProductionRule(
        ruleId,
        (currentState, graph) => true,  // Always applicable to check
        [(currentState, graph) => {
            const node = graph.getNode(currentState);
            if (!node) return [];

            const neighbors = node.getNeighbors();
            return neighbors
                .filter(neighbor => !blockedNodes.includes(neighbor.id))
                .map(neighbor => {
                    const edge = node.getEdgeTo(neighbor.id);
                    return new Action(
                        `move_${currentState}_to_${neighbor.id}`,
                        currentState,
                        neighbor.id,
                        edge.distance,
                        { distance: edge.distance, terrain: edge.terrain }
                    );
                });
        }],
        {
            description: `Constraint rule: avoid ${blockedNodes.join(', ')}`,
            type: 'constraint',
            blockedNodes: blockedNodes,
            priority: 2  // Higher priority than normal rules
        }
    );
}

/**
 * ============================================================================
 * PRODUCTION RULE EXECUTOR - AGENT USING PRODUCTION RULES
 * ============================================================================
 */

class ProductionRuleAgent {
    /**
     * Agent that uses production rules to find path
     */
    constructor(graph, strategy = 'bfs') {
        this.graph = graph;
        this.strategy = strategy;  // 'bfs', 'dijkstra', 'greedy', 'random'
        this.productionSystem = null;
    }

    /**
     * Initialize production system with rules
     * @param {string} initialState
     * @param {string} goalState
     */
    initializeSystem(initialState, goalState) {
        this.productionSystem = new ProductionSystem(initialState, this.graph);
        this.productionSystem.setGoal(goalState);

        // Add traversal rules for all nodes
        const rules = createAllTraversalRules(this.graph);
        rules.forEach(rule => this.productionSystem.addRule(rule));

        return this.productionSystem;
    }

    /**
     * Find path using production rules
     * @param {string} initialState
     * @param {string} goalState
     * @returns {Object} Path and execution details
     */
    findPath(initialState, goalState) {
        const startTime = performance.now();

        this.initializeSystem(initialState, goalState);
        const system = this.productionSystem;

        const openList = [[initialState]];
        const visited = new Set();
        const expansions = [];

        while (openList.length > 0) {
            const path = this.strategy === 'bfs'
                ? openList.shift()
                : openList.pop();

            const currentState = path[path.length - 1];

            if (currentState === goalState) {
                const endTime = performance.now();
                return {
                    path: path,
                    success: true,
                    steps: path.length - 1,
                    expansions: expansions.length,
                    time: (endTime - startTime).toFixed(2),
                    rulesApplied: system.rules.filter(r => r.applicationCount > 0),
                    executionLog: system.executionLog
                };
            }

            if (visited.has(currentState)) continue;
            visited.add(currentState);

            // Set current state
            system.stateManager.currentState = currentState;

            // Get applicable rules and their actions
            const applicableRules = system.getApplicableRules();
            const possibleActions = system.getPossibleActions();

            expansions.push({
                state: currentState,
                applicableRules: applicableRules.map(r => r.id),
                actions: possibleActions.length
            });

            // Expand successors
            for (const action of possibleActions) {
                if (!visited.has(action.toState)) {
                    openList.push([...path, action.toState]);
                }
            }
        }

        const endTime = performance.now();
        return {
            path: [],
            success: false,
            steps: 0,
            expansions: expansions.length,
            time: (endTime - startTime).toFixed(2),
            rulesApplied: []
        };
    }

    /**
     * Show production rules in detail
     */
    showProductionRules(initialState) {
        this.productionSystem = new ProductionSystem(initialState, this.graph);
        const rules = createAllTraversalRules(this.graph);
        rules.forEach(rule => this.productionSystem.addRule(rule));

        const ruleDetails = [];
        rules.forEach(rule => {
            const actions = rule.apply(initialState, this.graph);
            ruleDetails.push({
                ruleId: rule.id,
                condition: `IF at state ${initialState}`,
                applicableActions: actions.map(a => ({
                    action: a.id,
                    transition: `${a.fromState} → ${a.toState}`,
                    cost: a.cost
                }))
            });
        });

        return ruleDetails;
    }

    /**
     * Get rules for a specific state
     */
    getRulesForState(state) {
        if (!this.productionSystem) {
            this.productionSystem = new ProductionSystem(state, this.graph);
            createAllTraversalRules(this.graph)
                .forEach(rule => this.productionSystem.addRule(rule));
        }

        const applicableRules = this.productionSystem.rules
            .filter(rule => rule.isApplicable(state, this.graph));

        return applicableRules.map(rule => ({
            id: rule.id,
            description: rule.metadata.description,
            condition: `IF current_state = ${state}`,
            actions: rule.apply(state, this.graph).map(a => ({
                id: a.id,
                action: `THEN move to ${a.toState} with cost ${a.cost}`
            }))
        }));
    }
}

/**
 * ============================================================================
 * PRODUCTION RULES FORMATTER - Generate readable rules
 * ============================================================================
 */

class ProductionRulesFormatter {
    /**
     * Format all production rules as readable text
     * @param {Graph} graph
     * @returns {Array} Formatted rules
     */
    static formatAllRules(graph) {
        const rules = [];
        const nodes = graph.getAllNodes();

        nodes.forEach(node => {
            const neighbors = node.getNeighbors();
            neighbors.forEach(neighbor => {
                const edge = node.getEdgeTo(neighbor.id);
                rules.push({
                    ruleNumber: rules.length + 1,
                    ifPart: `IF current_state = ${node.id}`,
                    thenPart: `THEN move to ${neighbor.id} with cost ${edge.distance}`,
                    condition: `At node ${node.id}`,
                    action: `Move to node ${neighbor.id}`,
                    cost: edge.distance,
                    metadata: {
                        distance: edge.distance,
                        time: edge.time,
                        monetaryCost: edge.cost,
                        terrain: edge.terrain
                    }
                });
            });
        });

        return rules;
    }

    /**
     * Format rules for specific state
     * @param {Graph} graph
     * @param {string} state
     * @returns {Array} Rules applicable to this state
     */
    static formatRulesForState(graph, state) {
        const node = graph.getNode(state);
        if (!node) return [];

        const neighbors = node.getNeighbors();
        return neighbors.map(neighbor => {
            const edge = node.getEdgeTo(neighbor.id);
            return {
                condition: `IF current_state = ${state}`,
                action: `THEN move to ${neighbor.id}`,
                cost: edge.distance,
                metadata: {
                    distance: edge.distance,
                    time: edge.time,
                    monetaryCost: edge.cost,
                    terrain: edge.terrain
                }
            };
        });
    }

    /**
     * Format rules in more formal logic notation
     * @param {Graph} graph
     * @returns {Array} Formal rules
     */
    static formatFormalRules(graph) {
        const rules = [];
        const nodes = graph.getAllNodes();

        nodes.forEach(node => {
            const neighbors = node.getNeighbors();
            neighbors.forEach(neighbor => {
                const edge = node.getEdgeTo(neighbor.id);
                rules.push({
                    id: `R${rules.length + 1}`,
                    rule: `State(${node.id}) ∧ Connected(${node.id}, ${neighbor.id}) → Move(${node.id} → ${neighbor.id})`,
                    informal: `If at ${node.id} and connected to ${neighbor.id}, then move to ${neighbor.id}`,
                    precondition: `current_state = "${node.id}"`,
                    postcondition: `current_state = "${neighbor.id}"`,
                    cost: edge.distance
                });
            });
        });

        return rules;
    }
}

/**
 * Export for use in other modules
 */
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        ProductionRule,
        Action,
        StateManager,
        ProductionSystem,
        ProductionRuleAgent,
        ProductionRulesFormatter,
        createNodeTraversalRule,
        createAllTraversalRules,
        createConditionalRule,
        createConstraintRule
    };
}
