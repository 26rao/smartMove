/**
 * SmartMove City-Switch Traffic Simulator
 * 
 * Simulates vehicle traffic across multiple Indian cities
 * Alternates between cities every 3 seconds
 * Sends vehicle updates to backend API
 * 
 * Usage: node simulate.js
 */

const axios = require('axios');

// ============================================
// CONFIGURATION (Change if needed)
// ============================================
const BACKEND_URL = 'http://localhost:5000';
const CITY_SWITCH_INTERVAL = 3000; // 3 seconds
const UPDATE_INTERVAL = 500; // 500ms between vehicle updates
const VEHICLES_PER_CITY = 10;

// ============================================
// CITY CONFIGURATIONS
// ============================================
const CITIES = {
    bangalore: {
        id: 'bangalore',
        name: 'Bangalore',
        bounds: { north: 13.1, south: 12.8, east: 77.8, west: 77.4 }
    },
    mumbai: {
        id: 'mumbai',
        name: 'Mumbai',
        bounds: { north: 19.3, south: 18.9, east: 73.0, west: 72.7 }
    },
    delhi: {
        id: 'delhi',
        name: 'New Delhi',
        bounds: { north: 28.9, south: 28.4, east: 77.4, west: 76.9 }
    }
};

// ============================================
// STATE
// ============================================
let currentCityId = 'bangalore';
let vehicles = {};

// ============================================
// HELPER FUNCTIONS
// ============================================

function randomInRange(min, max) {
    return Math.random() * (max - min) + min;
}

function generateVehicleId(city) {
    return `VEH-${city.toUpperCase()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
}

function generatePosition(city) {
    const bounds = CITIES[city].bounds;
    return {
        lat: randomInRange(bounds.south, bounds.north),
        lon: randomInRange(bounds.west, bounds.east)
    };
}

function createVehicle(city) {
    const pos = generatePosition(city);
    const types = ['car', 'bus', 'truck', 'bike'];

    return {
        vehicleId: generateVehicleId(city),
        city: city,
        lat: pos.lat,
        lon: pos.lon,
        speed: Math.floor(randomInRange(20, 80)),
        heading: Math.floor(randomInRange(0, 360)),
        vehicleType: types[Math.floor(Math.random() * types.length)],
        timestamp: new Date().toISOString()
    };
}

function updateVehiclePosition(vehicle) {
    const city = CITIES[vehicle.city];
    const bounds = city.bounds;

    // Move vehicle slightly
    const speedFactor = vehicle.speed / 111000; // Convert to degrees
    vehicle.lat += (Math.random() - 0.5) * speedFactor * 0.1;
    vehicle.lon += (Math.random() - 0.5) * speedFactor * 0.1;

    // Keep within bounds
    vehicle.lat = Math.max(bounds.south, Math.min(bounds.north, vehicle.lat));
    vehicle.lon = Math.max(bounds.west, Math.min(bounds.east, vehicle.lon));

    // Update speed
    vehicle.speed = Math.max(0, Math.min(80, vehicle.speed + randomInRange(-5, 5)));

    // Update timestamp
    vehicle.timestamp = new Date().toISOString();

    return vehicle;
}

async function sendVehicleUpdate(vehicle) {
    try {
        await axios.post(`${BACKEND_URL}/api/vehicles/update`, vehicle);
        console.log(`✓ Sent: ${vehicle.vehicleId} in ${vehicle.city} (${vehicle.speed} km/h)`);
    } catch (error) {
        console.error(`✗ Failed to send ${vehicle.vehicleId}:`, error.message);
    }
}

async function switchCity() {
    const cityIds = Object.keys(CITIES);
    const currentIndex = cityIds.indexOf(currentCityId);
    const nextIndex = (currentIndex + 1) % cityIds.length;
    currentCityId = cityIds[nextIndex];

    console.log(`\n🏙️  SWITCHING TO: ${CITIES[currentCityId].name.toUpperCase()}\n`);

    // Notify backend of city change
    try {
        await axios.post(`${BACKEND_URL}/api/city/select`, {
            cityId: currentCityId
        });
        console.log(`✓ Backend notified: City set to ${currentCityId}\n`);
    } catch (error) {
        console.error(`✗ Failed to notify backend:`, error.message);
    }

    // Clear old vehicles
    vehicles = {};

    // Generate new vehicles for this city
    for (let i = 0; i < VEHICLES_PER_CITY; i++) {
        const vehicle = createVehicle(currentCityId);
        vehicles[vehicle.vehicleId] = vehicle;
    }
}

// ============================================
// MAIN SIMULATION LOOP
// ============================================

async function runSimulation() {
    console.log('🚀 SmartMove City-Switch Traffic Simulator\n');
    console.log('Configuration:');
    console.log(`  Backend URL: ${BACKEND_URL}`);
    console.log(`  City Switch Interval: ${CITY_SWITCH_INTERVAL}ms`);
    console.log(`  Update Interval: ${UPDATE_INTERVAL}ms`);
    console.log(`  Vehicles per City: ${VEHICLES_PER_CITY}\n`);

    // Initialize first city
    await switchCity();

    // City switching interval
    setInterval(switchCity, CITY_SWITCH_INTERVAL);

    // Vehicle update loop
    setInterval(() => {
        Object.values(vehicles).forEach(vehicle => {
            updateVehiclePosition(vehicle);
            sendVehicleUpdate(vehicle);
        });
    }, UPDATE_INTERVAL);
}

// ============================================
// START
// ============================================

runSimulation().catch(error => {
    console.error('Fatal error:', error);
    process.exit(1);
});

// Handle graceful shutdown
process.on('SIGINT', () => {
    console.log('\n\n👋 Shutting down simulator...');
    process.exit(0);
});
