/**
 * Graph-Based Environment System
 * 
 * A comprehensive JavaScript-based graph environment for route-finding and path analysis.
 * Supports nodes as locations, edges as routes with multiple attributes.
 * Enables dynamic evaluation of different paths and pathfinding strategies.
 */

/**
 * Node Class - Represents a location in the environment
 */
class Node {
    constructor(id, label, x = 0, y = 0, metadata = {}) {
        this.id = id;
        this.label = label;
        this.x = x;  // X coordinate for visualization
        this.y = y;  // Y coordinate for visualization
        this.metadata = metadata;  // Additional properties (type, population, etc.)
        this.connections = new Map();  // Map of connected nodes and their edges
    }

    /**
     * Add a connection to another node
     * @param {Node} targetNode - The destination node
     * @param {Edge} edge - The edge connecting these nodes
     */
    addConnection(targetNode, edge) {
        this.connections.set(targetNode.id, { node: targetNode, edge: edge });
    }

    /**
     * Get all connected nodes
     * @returns {Array} Array of connected nodes
     */
    getNeighbors() {
        return Array.from(this.connections.values()).map(conn => conn.node);
    }

    /**
     * Get edge to a specific neighbor
     * @param {string} nodeId - ID of the neighbor node
     * @returns {Edge|null} The edge if it exists
     */
    getEdgeTo(nodeId) {
        const connection = this.connections.get(nodeId);
        return connection ? connection.edge : null;
    }

    /**
     * Get all outgoing edges
     * @returns {Array} Array of edges from this node
     */
    getOutgoingEdges() {
        return Array.from(this.connections.values()).map(conn => conn.edge);
    }

    /**
     * Check if directly connected to another node
     * @param {string} nodeId - ID of the other node
     * @returns {boolean}
     */
    isConnectedTo(nodeId) {
        return this.connections.has(nodeId);
    }

    /**
     * Get distance to a specific neighbor
     * @param {string} nodeId - ID of the neighbor
     * @returns {number|null}
     */
    getDistance(nodeId) {
        const edge = this.getEdgeTo(nodeId);
        return edge ? edge.distance : null;
    }

    /**
     * Serialize node to JSON
     * @returns {Object}
     */
    toJSON() {
        return {
            id: this.id,
            label: this.label,
            position: { x: this.x, y: this.y },
            metadata: this.metadata
        };
    }
}

/**
 * Edge Class - Represents a route between nodes
 */
class Edge {
    constructor(fromId, toId, attributes = {}) {
        this.from = fromId;
        this.to = toId;
        
        // Primary attributes
        this.distance = attributes.distance || 0;  // Physical distance (km, miles, etc.)
        this.time = attributes.time || 0;          // Travel time (hours, minutes, etc.)
        this.cost = attributes.cost || 0;          // Monetary cost
        
        // Additional attributes
        this.speed = attributes.speed || null;     // Average speed
        this.terrain = attributes.terrain || 'road'; // Type of terrain/route
        this.trafficLevel = attributes.trafficLevel || 0; // 0-10 scale
        this.fuelConsumption = attributes.fuelConsumption || null; // Fuel used
        this.difficulty = attributes.difficulty || 0; // 0-10 difficulty scale
        this.toll = attributes.toll || 0;          // Toll fee
        this.availability = attributes.availability || true; // Is route available?
        
        // Custom attributes
        this.customAttributes = attributes.custom || {};
    }

    /**
     * Calculate cost for a specific metric
     * @param {string} metric - Which metric to use ('distance', 'time', 'cost', 'fuel', 'difficulty')
     * @returns {number}
     */
    getCost(metric = 'distance') {
        switch (metric.toLowerCase()) {
            case 'distance':
                return this.distance;
            case 'time':
                return this.time;
            case 'cost':
                return this.cost;
            case 'fuel':
                return this.fuelConsumption || this.distance * 0.1;  // Default: 0.1 per unit distance
            case 'difficulty':
                return this.difficulty;
            case 'toll':
                return this.toll;
            default:
                return this.distance;
        }
    }

    /**
     * Calculate combined cost (weighted sum of multiple metrics)
     * @param {Object} weights - Weight for each metric {distance: 0.5, time: 0.3, cost: 0.2}
     * @returns {number}
     */
    getWeightedCost(weights = {}) {
        let totalCost = 0;
        let totalWeight = 0;

        if (weights.distance) {
            totalCost += this.distance * weights.distance;
            totalWeight += weights.distance;
        }
        if (weights.time) {
            totalCost += this.time * weights.time;
            totalWeight += weights.time;
        }
        if (weights.cost) {
            totalCost += this.cost * weights.cost;
            totalWeight += weights.cost;
        }
        if (weights.fuel) {
            const fuelCost = this.fuelConsumption || this.distance * 0.1;
            totalCost += fuelCost * weights.fuel;
            totalWeight += weights.fuel;
        }
        if (weights.difficulty) {
            totalCost += this.difficulty * weights.difficulty;
            totalWeight += weights.difficulty;
        }

        return totalWeight > 0 ? totalCost / totalWeight : 0;
    }

    /**
     * Check if edge is available for traversal
     * @returns {boolean}
     */
    isAvailable() {
        return this.availability && this.distance > 0;
    }

    /**
     * Serialize edge to JSON
     * @returns {Object}
     */
    toJSON() {
        return {
            from: this.from,
            to: this.to,
            distance: this.distance,
            time: this.time,
            cost: this.cost,
            terrain: this.terrain,
            trafficLevel: this.trafficLevel,
            difficulty: this.difficulty,
            availability: this.availability
        };
    }
}

/**
 * Graph Class - Represents the entire network environment
 */
class Graph {
    constructor(directed = false) {
        this.nodes = new Map();        // Map of node ID to Node object
        this.edges = [];               // Array of all edges
        this.directed = directed;      // Directed or undirected graph
        this.metadata = {
            created: new Date(),
            lastModified: new Date(),
            description: ''
        };
    }

    /**
     * Add a node to the graph
     * @param {Node} node - Node to add
     * @returns {Node}
     */
    addNode(node) {
        if (this.nodes.has(node.id)) {
            console.warn(`Node ${node.id} already exists. Updating...`);
        }
        this.nodes.set(node.id, node);
        this.metadata.lastModified = new Date();
        return node;
    }

    /**
     * Add an edge to the graph
     * @param {string} fromId - Source node ID
     * @param {string} toId - Destination node ID
     * @param {Object} attributes - Edge attributes
     * @returns {Edge}
     */
    addEdge(fromId, toId, attributes = {}) {
        const fromNode = this.nodes.get(fromId);
        const toNode = this.nodes.get(toId);

        if (!fromNode || !toNode) {
            throw new Error(`One or both nodes do not exist: ${fromId}, ${toId}`);
        }

        const edge = new Edge(fromId, toId, attributes);
        this.edges.push(edge);
        fromNode.addConnection(toNode, edge);

        // Add reverse edge for undirected graphs
        if (!this.directed) {
            const reverseEdge = new Edge(toId, fromId, attributes);
            this.edges.push(reverseEdge);
            toNode.addConnection(fromNode, reverseEdge);
        }

        this.metadata.lastModified = new Date();
        return edge;
    }

    /**
     * Get a node by ID
     * @param {string} nodeId - Node ID
     * @returns {Node|null}
     */
    getNode(nodeId) {
        return this.nodes.get(nodeId) || null;
    }

    /**
     * Get all nodes
     * @returns {Array} Array of all nodes
     */
    getAllNodes() {
        return Array.from(this.nodes.values());
    }

    /**
     * Get all edges
     * @returns {Array}
     */
    getAllEdges() {
        return [...this.edges];
    }

    /**
     * Remove a node from the graph
     * @param {string} nodeId - Node ID to remove
     * @returns {boolean} Success indicator
     */
    removeNode(nodeId) {
        const node = this.nodes.get(nodeId);
        if (!node) return false;

        // Remove all edges connected to this node
        this.edges = this.edges.filter(edge => 
            edge.from !== nodeId && edge.to !== nodeId
        );

        // Remove connections from other nodes
        this.nodes.forEach(otherNode => {
            otherNode.connections.delete(nodeId);
        });

        this.nodes.delete(nodeId);
        this.metadata.lastModified = new Date();
        return true;
    }

    /**
     * Get edges between two nodes
     * @param {string} fromId - Source node ID
     * @param {string} toId - Destination node ID
     * @returns {Array} Array of edges
     */
    getEdges(fromId, toId) {
        return this.edges.filter(edge => 
            (edge.from === fromId && edge.to === toId) ||
            (!this.directed && edge.from === toId && edge.to === fromId)
        );
    }

    /**
     * Check if path exists between two nodes
     * @param {string} fromId - Source node ID
     * @param {string} toId - Destination node ID
     * @returns {boolean}
     */
    hasPath(fromId, toId) {
        if (fromId === toId) return true;
        
        const visited = new Set();
        const queue = [fromId];

        while (queue.length > 0) {
            const current = queue.shift();
            if (current === toId) return true;

            if (visited.has(current)) continue;
            visited.add(current);

            const node = this.getNode(current);
            if (node) {
                node.getNeighbors().forEach(neighbor => {
                    if (!visited.has(neighbor.id)) {
                        queue.push(neighbor.id);
                    }
                });
            }
        }

        return false;
    }

    /**
     * Get all neighbors of a node
     * @param {string} nodeId - Node ID
     * @returns {Array} Array of neighbor nodes
     */
    getNeighbors(nodeId) {
        const node = this.getNode(nodeId);
        return node ? node.getNeighbors() : [];
    }

    /**
     * Calculate graph statistics
     * @returns {Object} Statistics object
     */
    getStatistics() {
        const nodeCount = this.nodes.size;
        const edgeCount = this.edges.length;
        
        let totalDistance = 0;
        let totalTime = 0;
        let totalCost = 0;
        let minDistance = Infinity;
        let maxDistance = 0;

        this.edges.forEach(edge => {
            totalDistance += edge.distance;
            totalTime += edge.time;
            totalCost += edge.cost;
            minDistance = Math.min(minDistance, edge.distance);
            maxDistance = Math.max(maxDistance, edge.distance);
        });

        return {
            nodes: nodeCount,
            edges: edgeCount,
            directed: this.directed,
            avgDistance: nodeCount > 0 ? totalDistance / edgeCount : 0,
            minDistance: minDistance === Infinity ? 0 : minDistance,
            maxDistance: maxDistance,
            totalDistance: totalDistance,
            totalTime: totalTime,
            totalCost: totalCost,
            density: edgeCount / (nodeCount * (nodeCount - 1) / 2)
        };
    }

    /**
     * Find shortest path using Dijkstra's algorithm
     * @param {string} fromId - Start node ID
     * @param {string} toId - End node ID
     * @param {string} metric - Which metric to optimize ('distance', 'time', 'cost')
     * @returns {Object} Path info: {path, cost, nodes, edges}
     */
    findShortestPath(fromId, toId, metric = 'distance') {
        const distances = {};
        const previous = {};
        const visited = new Set();
        const unvisited = new Set();

        // Initialize distances
        this.nodes.forEach(node => {
            distances[node.id] = Infinity;
            previous[node.id] = null;
        });
        distances[fromId] = 0;

        // Dijkstra's algorithm
        let current = fromId;
        unvisited.add(fromId);

        while (unvisited.size > 0) {
            if (current === toId) break;

            const neighbors = this.getNode(current).getNeighbors();
            for (const neighbor of neighbors) {
                const edge = this.getNode(current).getEdgeTo(neighbor.id);
                const edgeCost = edge.getCost(metric);
                const newDistance = distances[current] + edgeCost;

                if (newDistance < distances[neighbor.id]) {
                    distances[neighbor.id] = newDistance;
                    previous[neighbor.id] = current;
                    unvisited.add(neighbor.id);
                }
            }

            visited.add(current);
            unvisited.delete(current);

            // Find next unvisited node with smallest distance
            let minDistance = Infinity;
            let nextNode = null;
            for (const nodeId of unvisited) {
                if (distances[nodeId] < minDistance) {
                    minDistance = distances[nodeId];
                    nextNode = nodeId;
                }
            }

            if (nextNode === null) break;
            current = nextNode;
        }

        // Reconstruct path
        const path = [];
        let node = toId;
        while (node !== null) {
            path.unshift(node);
            node = previous[node];
        }

        return {
            path: path,
            cost: distances[toId],
            found: distances[toId] !== Infinity,
            metric: metric,
            nodeCount: path.length,
            edgeCount: path.length - 1
        };
    }

    /**
     * Find all paths between two nodes (limited by depth)
     * @param {string} fromId - Start node ID
     * @param {string} toId - End node ID
     * @param {number} maxDepth - Maximum path length
     * @returns {Array} Array of paths
     */
    findAllPaths(fromId, toId, maxDepth = 10) {
        const allPaths = [];
        
        const dfs = (currentId, targetId, visited, path) => {
            if (currentId === targetId) {
                allPaths.push([...path]);
                return;
            }

            if (path.length >= maxDepth) return;

            const neighbors = this.getNeighbors(currentId);
            for (const neighbor of neighbors) {
                if (!visited.has(neighbor.id)) {
                    visited.add(neighbor.id);
                    path.push(neighbor.id);
                    dfs(neighbor.id, targetId, visited, path);
                    path.pop();
                    visited.delete(neighbor.id);
                }
            }
        };

        const visited = new Set([fromId]);
        dfs(fromId, toId, visited, [fromId]);
        
        return allPaths;
    }

    /**
     * Evaluate a specific path
     * @param {Array} path - Array of node IDs representing the path
     * @param {string|Object} metric - Single metric or weights object
     * @returns {Object} Evaluation results
     */
    evaluatePath(path, metric = 'distance') {
        if (path.length < 2) {
            return { valid: false, error: 'Path must have at least 2 nodes' };
        }

        let totalCost = 0;
        let totalDistance = 0;
        let totalTime = 0;
        let totalMonetaryCost = 0;
        let pathEdges = [];
        let valid = true;

        for (let i = 0; i < path.length - 1; i++) {
            const fromNode = this.getNode(path[i]);
            const toNode = this.getNode(path[i + 1]);

            if (!fromNode || !toNode) {
                return { valid: false, error: `Invalid node in path: ${path[i]} or ${path[i + 1]}` };
            }

            const edge = fromNode.getEdgeTo(toNode.id);
            if (!edge) {
                return { valid: false, error: `No edge between ${path[i]} and ${path[i + 1]}` };
            }

            pathEdges.push(edge);
            totalDistance += edge.distance;
            totalTime += edge.time;
            totalMonetaryCost += edge.cost;

            if (typeof metric === 'string') {
                totalCost += edge.getCost(metric);
            } else if (typeof metric === 'object') {
                totalCost += edge.getWeightedCost(metric);
            }
        }

        return {
            valid: true,
            path: path,
            steps: path.length - 1,
            totalDistance: totalDistance,
            totalTime: totalTime,
            totalCost: totalMonetaryCost,
            totalOptimizedCost: totalCost,
            metric: metric,
            edges: pathEdges,
            averageDistancePerStep: totalDistance / (path.length - 1),
            averageTimePerStep: totalTime / (path.length - 1)
        };
    }

    /**
     * Compare multiple paths
     * @param {Array} paths - Array of paths to compare
     * @param {string} metric - Metric to optimize
     * @returns {Object} Comparison results
     */
    comparePaths(paths, metric = 'distance') {
        const evaluations = paths.map((path, index) => ({
            index: index,
            ...this.evaluatePath(path, metric)
        }));

        evaluations.sort((a, b) => a.totalOptimizedCost - b.totalOptimizedCost);

        return {
            paths: evaluations,
            bestPath: evaluations[0],
            worstPath: evaluations[evaluations.length - 1],
            metric: metric,
            count: evaluations.length
        };
    }

    /**
     * Find path with constraints
     * @param {string} fromId - Start node
     * @param {string} toId - End node
     * @param {Object} constraints - Constraints {maxDistance, maxTime, maxCost, avoid: []}
     * @returns {Object} Path result
     */
    findPathWithConstraints(fromId, toId, constraints = {}) {
        const maxDistance = constraints.maxDistance || Infinity;
        const maxTime = constraints.maxTime || Infinity;
        const maxCost = constraints.maxCost || Infinity;
        const avoidNodes = new Set(constraints.avoid || []);

        // BFS with constraint checking
        const queue = [{ current: fromId, path: [fromId], dist: 0, time: 0, cost: 0 }];
        const visited = new Set();

        while (queue.length > 0) {
            const { current, path, dist, time, cost } = queue.shift();

            if (current === toId) {
                return { valid: true, path, distance: dist, time, cost };
            }

            if (visited.has(current)) continue;
            visited.add(current);

            const neighbors = this.getNeighbors(current);
            for (const neighbor of neighbors) {
                if (avoidNodes.has(neighbor.id)) continue;

                const edge = this.getNode(current).getEdgeTo(neighbor.id);
                const newDist = dist + edge.distance;
                const newTime = time + edge.time;
                const newCost = cost + edge.cost;

                if (newDist <= maxDistance && newTime <= maxTime && newCost <= maxCost) {
                    queue.push({
                        current: neighbor.id,
                        path: [...path, neighbor.id],
                        dist: newDist,
                        time: newTime,
                        cost: newCost
                    });
                }
            }
        }

        return { valid: false, error: 'No path found satisfying constraints' };
    }

    /**
     * Serialize graph to JSON
     * @returns {Object}
     */
    toJSON() {
        return {
            metadata: this.metadata,
            directed: this.directed,
            nodes: this.getAllNodes().map(n => n.toJSON()),
            edges: this.getAllEdges().map(e => e.toJSON())
        };
    }

    /**
     * Load graph from JSON
     * @param {Object} data - JSON data
     * @returns {Graph}
     */
    static fromJSON(data) {
        const graph = new Graph(data.directed);
        graph.metadata = data.metadata;

        // Add nodes
        data.nodes.forEach(nodeData => {
            const node = new Node(
                nodeData.id,
                nodeData.label,
                nodeData.position.x,
                nodeData.position.y,
                nodeData.metadata
            );
            graph.addNode(node);
        });

        // Add edges
        data.edges.forEach(edgeData => {
            graph.addEdge(edgeData.from, edgeData.to, {
                distance: edgeData.distance,
                time: edgeData.time,
                cost: edgeData.cost,
                terrain: edgeData.terrain,
                trafficLevel: edgeData.trafficLevel,
                difficulty: edgeData.difficulty
            });
        });

        return graph;
    }
}

/**
 * PathEvaluator - Advanced path analysis tool
 */
class PathEvaluator {
    constructor(graph) {
        this.graph = graph;
    }

    /**
     * Evaluate path efficiency (steps vs distance)
     * @param {Array} path - Path to evaluate
     * @returns {Object} Efficiency metrics
     */
    evaluateEfficiency(path) {
        const pathInfo = this.graph.evaluatePath(path);
        if (!pathInfo.valid) return pathInfo;

        const stats = this.graph.getStatistics();
        
        return {
            ...pathInfo,
            efficiency: {
                distancePerStep: pathInfo.totalDistance / pathInfo.steps,
                timePerStep: pathInfo.totalTime / pathInfo.steps,
                costPerStep: pathInfo.totalCost / pathInfo.steps,
                comparedToAvg: {
                    distancePerStepVsAvg: (pathInfo.totalDistance / pathInfo.steps) / stats.avgDistance
                }
            }
        };
    }

    /**
     * Compare optimality of different metrics
     * @param {Array} path - Path to analyze
     * @returns {Object} Optimality comparison
     */
    compareOptimality(path) {
        const byDistance = this.graph.findShortestPath(path[0], path[path.length - 1], 'distance');
        const byTime = this.graph.findShortestPath(path[0], path[path.length - 1], 'time');
        const byCost = this.graph.findShortestPath(path[0], path[path.length - 1], 'cost');

        const pathInfo = this.graph.evaluatePath(path);

        return {
            givenPath: pathInfo,
            optimalDistance: byDistance,
            optimalTime: byTime,
            optimalCost: byCost,
            comparison: {
                distanceOptimal: pathInfo.totalDistance === byDistance.cost,
                timeOptimal: pathInfo.totalTime === byTime.cost,
                costOptimal: pathInfo.totalCost === byCost.cost
            }
        };
    }

    /**
     * Suggest alternative paths
     * @param {Array} path - Current path
     * @param {number} count - Number of alternatives
     * @returns {Array} Alternative paths
     */
    suggestAlternatives(path, count = 3) {
        const start = path[0];
        const end = path[path.length - 1];
        const allPaths = this.graph.findAllPaths(start, end, path.length + 2);

        const evaluated = allPaths.map(p => ({
            path: p,
            ...this.graph.evaluatePath(p)
        }));

        return evaluated
            .sort((a, b) => a.totalDistance - b.totalDistance)
            .slice(0, count);
    }
}

// ============================================================================
// Export for use in other modules
// ============================================================================

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { Node, Edge, Graph, PathEvaluator };
}
