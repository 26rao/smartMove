/**
 * A* Pathfinding Algorithm
 * 
 * Finds optimal paths through road networks using A* search
 * Used for routing simulated vehicles along real roads
 */

const roadNetworkLoader = require('./roadNetworkLoader');

class Pathfinder {
    constructor(city) {
        this.city = city;
        this.network = roadNetworkLoader.getNetwork(city);
        this.buildAdjacencyList();
    }

    /**
     * Build adjacency list for faster pathfinding
     */
    buildAdjacencyList() {
        this.adjacency = {};

        this.network.graph.edges.forEach(edge => {
            // Forward direction
            if (!this.adjacency[edge.from]) {
                this.adjacency[edge.from] = [];
            }
            this.adjacency[edge.from].push({
                to: edge.to,
                edge: edge,
                cost: edge.length || this.calculateEdgeLength(edge)
            });

            // Bidirectional roads (most roads are two-way)
            if (!this.adjacency[edge.to]) {
                this.adjacency[edge.to] = [];
            }
            this.adjacency[edge.to].push({
                to: edge.from,
                edge: edge,
                cost: edge.length || this.calculateEdgeLength(edge)
            });
        });
    }

    /**
     * Find shortest path using A* algorithm
     */
    findPath(startNode, endNode) {
        if (startNode === endNode) {
            return this.createSingleNodePath(startNode);
        }

        const openSet = new PriorityQueue();
        const cameFrom = {};
        const gScore = { [startNode]: 0 };
        const fScore = { [startNode]: this.heuristic(startNode, endNode) };

        openSet.enqueue(startNode, fScore[startNode]);

        let iterations = 0;
        const maxIterations = 1000; // Prevent infinite loops

        while (!openSet.isEmpty() && iterations < maxIterations) {
            iterations++;
            const current = openSet.dequeue();

            if (current === endNode) {
                return this.reconstructPath(cameFrom, current, startNode);
            }

            const neighbors = this.adjacency[current] || [];

            neighbors.forEach(neighbor => {
                const tentativeGScore = gScore[current] + neighbor.cost;

                if (!gScore[neighbor.to] || tentativeGScore < gScore[neighbor.to]) {
                    cameFrom[neighbor.to] = { node: current, edge: neighbor.edge };
                    gScore[neighbor.to] = tentativeGScore;
                    fScore[neighbor.to] = tentativeGScore + this.heuristic(neighbor.to, endNode);

                    if (!openSet.contains(neighbor.to)) {
                        openSet.enqueue(neighbor.to, fScore[neighbor.to]);
                    }
                }
            });
        }

        // No path found, return null
        return null;
    }

    /**
     * Reconstruct path from A* search
     */
    reconstructPath(cameFrom, current, start) {
        const path = [];
        const edges = [];
        const nodes = [current];

        while (cameFrom[current]) {
            edges.unshift(cameFrom[current].edge);
            current = cameFrom[current].node;
            nodes.unshift(current);
        }

        // Convert edges to polyline coordinates
        const polyline = [];
        edges.forEach(edge => {
            edge.geometry.forEach(coord => {
                polyline.push(coord);
            });
        });

        // Remove duplicate consecutive points
        const uniquePolyline = [];
        polyline.forEach((point, idx) => {
            if (idx === 0 ||
                point[0] !== polyline[idx - 1][0] ||
                point[1] !== polyline[idx - 1][1]) {
                uniquePolyline.push(point);
            }
        });

        return {
            nodes,
            edges,
            polyline: uniquePolyline,
            distance: this.calculatePathDistance(edges)
        };
    }

    /**
     * Create path for single node (no movement needed)
     */
    createSingleNodePath(nodeId) {
        const node = this.network.graph.nodes[nodeId];
        return {
            nodes: [nodeId],
            edges: [],
            polyline: [[node.lat, node.lon]],
            distance: 0
        };
    }

    /**
     * Heuristic function (straight-line distance)
     */
    heuristic(nodeA, nodeB) {
        const a = this.network.graph.nodes[nodeA];
        const b = this.network.graph.nodes[nodeB];

        if (!a || !b) return Infinity;

        // Haversine distance
        const R = 6371e3; // Earth radius in meters
        const φ1 = a.lat * Math.PI / 180;
        const φ2 = b.lat * Math.PI / 180;
        const Δφ = (b.lat - a.lat) * Math.PI / 180;
        const Δλ = (b.lon - a.lon) * Math.PI / 180;

        const a_calc = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
            Math.cos(φ1) * Math.cos(φ2) *
            Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
        const c = 2 * Math.atan2(Math.sqrt(a_calc), Math.sqrt(1 - a_calc));

        return R * c;
    }

    /**
     * Calculate edge length
     */
    calculateEdgeLength(edge) {
        if (edge.length) return edge.length;

        let totalLength = 0;
        for (let i = 0; i < edge.geometry.length - 1; i++) {
            const [lat1, lon1] = edge.geometry[i];
            const [lat2, lon2] = edge.geometry[i + 1];
            totalLength += this.heuristic(
                { lat: lat1, lon: lon1 },
                { lat: lat2, lon: lon2 }
            );
        }
        return totalLength;
    }

    /**
     * Calculate total path distance
     */
    calculatePathDistance(edges) {
        return edges.reduce((sum, edge) => {
            return sum + (edge.length || this.calculateEdgeLength(edge));
        }, 0);
    }
}

/**
 * Priority Queue for A* algorithm
 */
class PriorityQueue {
    constructor() {
        this.items = [];
        this.itemSet = new Set();
    }

    enqueue(item, priority) {
        this.items.push({ item, priority });
        this.itemSet.add(item);
        this.items.sort((a, b) => a.priority - b.priority);
    }

    dequeue() {
        const removed = this.items.shift();
        if (removed) {
            this.itemSet.delete(removed.item);
            return removed.item;
        }
        return null;
    }

    contains(item) {
        return this.itemSet.has(item);
    }

    isEmpty() {
        return this.items.length === 0;
    }
}

module.exports = Pathfinder;
