/**
 * Road-Based Traffic Simulator (Node.js version)
 * 
 * Replaces the Python simulator with a Node.js implementation
 * Uses road networks and A* pathfinding for realistic vehicle movement
 * 
 * Usage: node roadSimulator.js
 */

const axios = require('axios');
const VehicleSimulator = require('./vehicleSimulator');

// ============================================
// CONFIGURATION
// ============================================
const BACKEND_URL = 'http://localhost:5000';
const UPDATE_INTERVAL = 500; // 500ms between updates
const MAX_VEHICLES = 20;

// ============================================
// STATE
// ============================================
let currentCity = 'bangalore';
let simulator = null;
let vehicleTypes = ['car', 'bus', 'auto', 'bike', 'truck'];

// ============================================
// INITIALIZATION
// ============================================

async function initialize() {
    console.log('🚀 SmartMove Road-Based Traffic Simulator\n');
    console.log('Configuration:');
    console.log(`  Backend URL: ${BACKEND_URL}`);
    console.log(`  Update Interval: ${UPDATE_INTERVAL}ms`);
    console.log(`  Max Vehicles: ${MAX_VEHICLES}\n`);

    // Fetch current city from backend
    try {
        const response = await axios.get(`${BACKEND_URL}/api/city/current`);
        currentCity = response.data.city || 'bangalore';
        console.log(`🏙️  Current city: ${currentCity}\n`);
    } catch (error) {
        console.log(`⚠️  Could not fetch city, using default: ${currentCity}\n`);
    }

    // Initialize simulator
    simulator = new VehicleSimulator(currentCity);

    // Create initial vehicles
    for (let i = 0; i < MAX_VEHICLES; i++) {
        const type = vehicleTypes[Math.floor(Math.random() * vehicleTypes.length)];
        const vehicleId = `VEH-${currentCity.toUpperCase()}-${Date.now()}-${i}`;

        const vehicle = simulator.createVehicle(vehicleId, type);
        if (vehicle) {
            console.log(`✓ Created ${type}: ${vehicleId}`);
        }
    }

    console.log(`\n✅ Initialized with ${simulator.getVehicleCount()} vehicles\n`);
}

// ============================================
// CITY MANAGEMENT
// ============================================

async function checkCityChange() {
    try {
        const response = await axios.get(`${BACKEND_URL}/api/city/current`);
        const newCity = response.data.city;

        if (newCity && newCity !== currentCity) {
            console.log(`\n🏙️  City changed: ${currentCity} → ${newCity}\n`);
            currentCity = newCity;

            // Switch simulator to new city
            simulator.switchCity(newCity);

            // Create new vehicles for new city
            for (let i = 0; i < MAX_VEHICLES; i++) {
                const type = vehicleTypes[Math.floor(Math.random() * vehicleTypes.length)];
                const vehicleId = `VEH-${currentCity.toUpperCase()}-${Date.now()}-${i}`;

                const vehicle = simulator.createVehicle(vehicleId, type);
                if (vehicle) {
                    console.log(`✓ Created ${type}: ${vehicleId}`);
                }
            }

            console.log(`\n✅ Switched to ${newCity} with ${simulator.getVehicleCount()} vehicles\n`);
        }
    } catch (error) {
        // Silently fail, will retry next time
    }
}

// ============================================
// VEHICLE UPDATES
// ============================================

async function sendVehicleUpdate(vehicle) {
    try {
        await axios.post(`${BACKEND_URL}/api/vehicles/update`, vehicle);
    } catch (error) {
        // Silently fail to avoid console spam
    }
}

function updateVehicles() {
    const vehicles = simulator.getAllVehicles();

    vehicles.forEach(vehicle => {
        // Update vehicle position
        const updated = simulator.updateVehicle(vehicle.vehicleId);

        if (updated) {
            // Send to backend
            sendVehicleUpdate(updated);
        } else {
            // Vehicle was removed, create a new one
            const type = vehicleTypes[Math.floor(Math.random() * vehicleTypes.length)];
            const vehicleId = `VEH-${currentCity.toUpperCase()}-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`;

            const newVehicle = simulator.createVehicle(vehicleId, type);
            if (newVehicle) {
                sendVehicleUpdate(newVehicle);
            }
        }
    });
}

// ============================================
// MAIN LOOP
// ============================================

async function run() {
    await initialize();

    // Check for city changes every 5 seconds
    setInterval(checkCityChange, 5000);

    // Update vehicles
    setInterval(updateVehicles, UPDATE_INTERVAL);

    // Status logging every 10 seconds
    setInterval(() => {
        const count = simulator.getVehicleCount();
        console.log(`📊 Status: ${count} vehicles active in ${currentCity}`);
    }, 10000);
}

// ============================================
// START
// ============================================

run().catch(error => {
    console.error('❌ Fatal error:', error);
    process.exit(1);
});

// Handle graceful shutdown
process.on('SIGINT', () => {
    console.log('\n\n👋 Shutting down simulator...');
    process.exit(0);
});
