/**
 * Road-Based Vehicle Simulator
 * 
 * Simulates vehicles moving along actual road networks
 * Uses A* pathfinding to route vehicles on real roads
 * Supports multiple vehicle types with realistic movement
 */

const roadNetworkLoader = require('./roadNetworkLoader');
const Pathfinder = require('./pathfinder');

class VehicleSimulator {
    constructor(city) {
        this.city = city;
        this.network = roadNetworkLoader.getNetwork(city);
        this.pathfinder = new Pathfinder(city);
        this.vehicles = new Map();

        console.log(`🚗 Vehicle Simulator initialized for ${city}`);
    }

    /**
     * Create a new vehicle with a route
     */
    createVehicle(vehicleId, type = 'car') {
        // Get random start and end nodes
        const startNode = roadNetworkLoader.getRandomNode(this.city);
        const endNode = roadNetworkLoader.getRandomNode(this.city);

        // Find path using A*
        const path = this.pathfinder.findPath(startNode, endNode);

        if (!path || path.polyline.length === 0) {
            console.log(`⚠️  No path found for ${vehicleId}`);
            return null;
        }

        const vehicle = {
            vehicleId,
            city: this.city,
            type,
            path: path.polyline,
            pathDistance: path.distance,
            currentIndex: 0,
            speed: this.getBaseSpeed(type),
            heading: 0,
            roadSegment: path.edges[0]?.id || 'unknown',
            startNode,
            endNode,
            timestamp: new Date().toISOString()
        };

        // Set initial position
        const [lat, lon] = path.polyline[0];
        vehicle.lat = lat;
        vehicle.lon = lon;

        // Calculate initial heading
        if (path.polyline.length > 1) {
            const [nextLat, nextLon] = path.polyline[1];
            vehicle.heading = this.calculateHeading(lat, lon, nextLat, nextLon);
        }

        this.vehicles.set(vehicleId, vehicle);
        return vehicle;
    }

    /**
     * Update vehicle position along its path
     */
    updateVehicle(vehicleId) {
        const vehicle = this.vehicles.get(vehicleId);
        if (!vehicle) return null;

        // Calculate how many steps to move based on speed
        // Speed is in km/h, we want to move realistically
        const stepsPerUpdate = Math.max(1, Math.floor(vehicle.speed / 50));

        vehicle.currentIndex += stepsPerUpdate;

        // Check if reached destination
        if (vehicle.currentIndex >= vehicle.path.length - 1) {
            // Generate new route
            return this.regenerateRoute(vehicleId);
        }

        // Ensure index is within bounds
        vehicle.currentIndex = Math.min(vehicle.currentIndex, vehicle.path.length - 1);

        // Update position
        const [lat, lon] = vehicle.path[vehicle.currentIndex];
        const prevLat = vehicle.lat;
        const prevLon = vehicle.lon;

        vehicle.lat = lat;
        vehicle.lon = lon;

        // Update heading
        vehicle.heading = this.calculateHeading(prevLat, prevLon, lat, lon);

        // Vary speed realistically
        vehicle.speed = this.varySpeed(vehicle.speed, vehicle.type);

        // Update timestamp
        vehicle.timestamp = new Date().toISOString();

        return vehicle;
    }

    /**
     * Regenerate route for a vehicle
     */
    regenerateRoute(vehicleId) {
        const vehicle = this.vehicles.get(vehicleId);
        if (!vehicle) return null;

        // Use current end as new start
        const startNode = vehicle.endNode;
        const endNode = roadNetworkLoader.getRandomNode(this.city);

        const newPath = this.pathfinder.findPath(startNode, endNode);

        if (newPath && newPath.polyline.length > 0) {
            vehicle.path = newPath.polyline;
            vehicle.pathDistance = newPath.distance;
            vehicle.currentIndex = 0;
            vehicle.startNode = startNode;
            vehicle.endNode = endNode;
            vehicle.roadSegment = newPath.edges[0]?.id || 'unknown';

            // Update position
            const [lat, lon] = newPath.polyline[0];
            vehicle.lat = lat;
            vehicle.lon = lon;

            return vehicle;
        }

        // If no path found, remove vehicle
        this.vehicles.delete(vehicleId);
        return null;
    }

    /**
     * Get base speed for vehicle type
     */
    getBaseSpeed(type) {
        const speeds = {
            car: 50,
            bus: 40,
            auto: 35,
            bike: 45,
            truck: 45
        };
        return speeds[type] || 50;
    }

    /**
     * Vary speed realistically
     */
    varySpeed(currentSpeed, type) {
        // Random variation ±10 km/h
        const variation = (Math.random() - 0.5) * 10;
        const newSpeed = currentSpeed + variation;

        // Speed limits by vehicle type
        const limits = {
            car: { min: 20, max: 80 },
            bus: { min: 15, max: 60 },
            auto: { min: 10, max: 50 },
            bike: { min: 15, max: 70 },
            truck: { min: 20, max: 65 }
        };

        const limit = limits[type] || limits.car;
        return Math.max(limit.min, Math.min(limit.max, newSpeed));
    }

    /**
     * Calculate heading between two points
     */
    calculateHeading(lat1, lon1, lat2, lon2) {
        const dLon = (lon2 - lon1) * Math.PI / 180;
        const y = Math.sin(dLon) * Math.cos(lat2 * Math.PI / 180);
        const x = Math.cos(lat1 * Math.PI / 180) * Math.sin(lat2 * Math.PI / 180) -
            Math.sin(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.cos(dLon);

        let heading = Math.atan2(y, x) * 180 / Math.PI;
        return (heading + 360) % 360;
    }

    /**
     * Get all vehicles
     */
    getAllVehicles() {
        return Array.from(this.vehicles.values());
    }

    /**
     * Get vehicle by ID
     */
    getVehicle(vehicleId) {
        return this.vehicles.get(vehicleId);
    }

    /**
     * Remove vehicle
     */
    removeVehicle(vehicleId) {
        return this.vehicles.delete(vehicleId);
    }

    /**
     * Clear all vehicles
     */
    clearVehicles() {
        this.vehicles.clear();
        console.log(`🧹 Cleared all vehicles for ${this.city}`);
    }

    /**
     * Get vehicle count
     */
    getVehicleCount() {
        return this.vehicles.size;
    }

    /**
     * Switch to a different city
     */
    switchCity(newCity) {
        this.city = newCity;
        this.network = roadNetworkLoader.getNetwork(newCity);
        this.pathfinder = new Pathfinder(newCity);
        this.clearVehicles();

        console.log(`🏙️  Switched to ${newCity}`);
    }
}

module.exports = VehicleSimulator;
