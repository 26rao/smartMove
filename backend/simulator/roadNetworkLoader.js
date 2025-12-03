/**
 * Road Network Loader
 * 
 * Loads and manages road network data for different cities
 * Provides access to nodes, edges, and road geometry
 */

const fs = require('fs');
const path = require('path');

class RoadNetworkLoader {
    constructor() {
        this.networks = {};
        this.networksPath = path.join(__dirname, 'roadNetworks');

        // Ensure directory exists
        if (!fs.existsSync(this.networksPath)) {
            fs.mkdirSync(this.networksPath, { recursive: true });
            console.log('📁 Created roadNetworks directory');
        }

        this.loadAllNetworks();
    }

    /**
     * Load all available road networks
     */
    loadAllNetworks() {
        const cities = ['bangalore', 'mumbai', 'delhi', 'hyderabad', 'chennai', 'pune'];

        cities.forEach(city => {
            try {
                const filePath = path.join(this.networksPath, `${city}.json`);

                if (fs.existsSync(filePath)) {
                    const data = fs.readFileSync(filePath, 'utf8');
                    this.networks[city] = JSON.parse(data);
                    console.log(`✓ Loaded road network for ${city} (${Object.keys(this.networks[city].graph.nodes).length} nodes, ${this.networks[city].graph.edges.length} edges)`);
                } else {
                    console.log(`⚠️  Road network not found for ${city}, using fallback`);
                    this.networks[city] = this.generateFallbackNetwork(city);
                }
            } catch (error) {
                console.error(`✗ Failed to load ${city}:`, error.message);
                this.networks[city] = this.generateFallbackNetwork(city);
            }
        });
    }

    /**
     * Generate a simple fallback network for cities without OSM data
     */
    generateFallbackNetwork(cityId) {
        const cityConfigs = {
            bangalore: { center: { lat: 12.9716, lon: 77.5946 }, bounds: { north: 13.1, south: 12.8, east: 77.8, west: 77.4 } },
            mumbai: { center: { lat: 19.0760, lon: 72.8777 }, bounds: { north: 19.3, south: 18.9, east: 73.0, west: 72.7 } },
            delhi: { center: { lat: 28.6139, lon: 77.2090 }, bounds: { north: 28.9, south: 28.4, east: 77.4, west: 76.9 } },
            hyderabad: { center: { lat: 17.3850, lon: 78.4867 }, bounds: { north: 17.6, south: 17.2, east: 78.7, west: 78.3 } },
            chennai: { center: { lat: 13.0827, lon: 80.2707 }, bounds: { north: 13.3, south: 12.9, east: 80.5, west: 80.1 } },
            pune: { center: { lat: 18.5204, lon: 73.8567 }, bounds: { north: 18.7, south: 18.4, east: 74.0, west: 73.7 } }
        };

        const config = cityConfigs[cityId] || cityConfigs.bangalore;
        const nodes = {};
        const edges = [];

        // Create a simple grid network
        const gridSize = 10;
        const latStep = (config.bounds.north - config.bounds.south) / gridSize;
        const lonStep = (config.bounds.east - config.bounds.west) / gridSize;

        // Generate nodes in a grid
        for (let i = 0; i <= gridSize; i++) {
            for (let j = 0; j <= gridSize; j++) {
                const nodeId = `node_${i}_${j}`;
                nodes[nodeId] = {
                    lat: config.bounds.south + (i * latStep),
                    lon: config.bounds.west + (j * lonStep)
                };
            }
        }

        // Generate edges (horizontal and vertical connections)
        for (let i = 0; i <= gridSize; i++) {
            for (let j = 0; j <= gridSize; j++) {
                const nodeId = `node_${i}_${j}`;

                // Horizontal edge
                if (j < gridSize) {
                    const nextNodeId = `node_${i}_${j + 1}`;
                    edges.push({
                        id: `edge_h_${i}_${j}`,
                        from: nodeId,
                        to: nextNodeId,
                        geometry: [
                            [nodes[nodeId].lat, nodes[nodeId].lon],
                            [nodes[nextNodeId].lat, nodes[nextNodeId].lon]
                        ],
                        length: this.calculateDistance(nodes[nodeId], nodes[nextNodeId]),
                        roadType: 'secondary',
                        speedLimit: 50
                    });
                }

                // Vertical edge
                if (i < gridSize) {
                    const nextNodeId = `node_${i + 1}_${j}`;
                    edges.push({
                        id: `edge_v_${i}_${j}`,
                        from: nodeId,
                        to: nextNodeId,
                        geometry: [
                            [nodes[nodeId].lat, nodes[nodeId].lon],
                            [nodes[nextNodeId].lat, nodes[nextNodeId].lon]
                        ],
                        length: this.calculateDistance(nodes[nodeId], nodes[nextNodeId]),
                        roadType: 'secondary',
                        speedLimit: 50
                    });
                }
            }
        }

        return {
            type: 'FeatureCollection',
            city: cityId,
            graph: { nodes, edges }
        };
    }

    /**
     * Calculate distance between two points (Haversine formula)
     */
    calculateDistance(point1, point2) {
        const R = 6371e3; // Earth radius in meters
        const φ1 = point1.lat * Math.PI / 180;
        const φ2 = point2.lat * Math.PI / 180;
        const Δφ = (point2.lat - point1.lat) * Math.PI / 180;
        const Δλ = (point2.lon - point1.lon) * Math.PI / 180;

        const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
            Math.cos(φ1) * Math.cos(φ2) *
            Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

        return R * c;
    }

    /**
     * Get network for a specific city
     */
    getNetwork(city) {
        return this.networks[city] || this.networks.bangalore;
    }

    /**
     * Get a random node from a city's network
     */
    getRandomNode(city) {
        const network = this.getNetwork(city);
        const nodeIds = Object.keys(network.graph.nodes);
        return nodeIds[Math.floor(Math.random() * nodeIds.length)];
    }

    /**
     * Get node coordinates
     */
    getNode(nodeId, city) {
        const network = this.getNetwork(city);
        return network.graph.nodes[nodeId];
    }

    /**
     * Get edge by ID
     */
    getEdge(edgeId, city) {
        const network = this.getNetwork(city);
        return network.graph.edges.find(e => e.id === edgeId);
    }

    /**
     * Get all edges from a node
     */
    getEdgesFromNode(nodeId, city) {
        const network = this.getNetwork(city);
        return network.graph.edges.filter(e => e.from === nodeId);
    }

    /**
     * Reload network for a city
     */
    reloadNetwork(city) {
        const filePath = path.join(this.networksPath, `${city}.json`);

        if (fs.existsSync(filePath)) {
            const data = fs.readFileSync(filePath, 'utf8');
            this.networks[city] = JSON.parse(data);
            console.log(`🔄 Reloaded road network for ${city}`);
            return true;
        }

        return false;
    }
}

// Export singleton instance
module.exports = new RoadNetworkLoader();
