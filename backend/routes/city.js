const express = require('express');
const router = express.Router();

// City configuration
const CITIES = {
    bangalore: {
        id: 'bangalore',
        name: 'Bangalore',
        state: 'Karnataka',
        center: { lat: 12.9716, lon: 77.5946 },
        bounds: {
            north: 13.1,
            south: 12.8,
            east: 77.8,
            west: 77.4
        },
        zoom: 12
    },
    delhi: {
        id: 'delhi',
        name: 'New Delhi',
        state: 'Delhi',
        center: { lat: 28.6139, lon: 77.2090 },
        bounds: {
            north: 28.9,
            south: 28.4,
            east: 77.4,
            west: 76.9
        },
        zoom: 11
    },
    mumbai: {
        id: 'mumbai',
        name: 'Mumbai',
        state: 'Maharashtra',
        center: { lat: 19.0760, lon: 72.8777 },
        bounds: {
            north: 19.3,
            south: 18.9,
            east: 73.0,
            west: 72.7
        },
        zoom: 11
    },
    hyderabad: {
        id: 'hyderabad',
        name: 'Hyderabad',
        state: 'Telangana',
        center: { lat: 17.3850, lon: 78.4867 },
        bounds: {
            north: 17.6,
            south: 17.2,
            east: 78.7,
            west: 78.3
        },
        zoom: 11
    },
    chennai: {
        id: 'chennai',
        name: 'Chennai',
        state: 'Tamil Nadu',
        center: { lat: 13.0827, lon: 80.2707 },
        bounds: {
            north: 13.3,
            south: 12.9,
            east: 80.5,
            west: 80.1
        },
        zoom: 11
    },
    pune: {
        id: 'pune',
        name: 'Pune',
        state: 'Maharashtra',
        center: { lat: 18.5204, lon: 73.8567 },
        bounds: {
            north: 18.7,
            south: 18.4,
            east: 74.0,
            west: 73.7
        },
        zoom: 12
    },
    kolkata: {
        id: 'kolkata',
        name: 'Kolkata',
        state: 'West Bengal',
        center: { lat: 22.5726, lon: 88.3639 },
        bounds: {
            north: 22.8,
            south: 22.4,
            east: 88.5,
            west: 88.2
        },
        zoom: 11
    },
    ahmedabad: {
        id: 'ahmedabad',
        name: 'Ahmedabad',
        state: 'Gujarat',
        center: { lat: 23.0225, lon: 72.5714 },
        bounds: {
            north: 23.2,
            south: 22.9,
            east: 72.7,
            west: 72.4
        },
        zoom: 11
    }
};

// Current city (shared state)
let currentCity = 'bangalore';

/**
 * GET /api/city/current
 * Get current selected city
 */
router.get('/current', (req, res) => {
    const city = CITIES[currentCity];
    res.json({
        city: currentCity,
        ...city
    });
});

/**
 * POST /api/city/select
 * Select a new city
 */
router.post('/select', (req, res) => {
    const { cityId } = req.body;

    if (!cityId || !CITIES[cityId]) {
        return res.status(400).json({
            error: 'Invalid city ID',
            availableCities: Object.keys(CITIES)
        });
    }

    const previousCity = currentCity;
    currentCity = cityId;

    console.log(`🏙️  City changed: ${previousCity} → ${currentCity}`);

    // Broadcast city change via Socket.IO
    const io = req.app.get('io');
    if (io) {
        io.emit('city:changed', {
            city: currentCity,
            ...CITIES[currentCity]
        });
    }

    // Clear city-specific data
    const app = req.app;
    app.set('activeVehicles', []);

    res.json({
        success: true,
        previousCity,
        currentCity,
        city: CITIES[currentCity]
    });
});

/**
 * GET /api/city/list
 * Get all available cities
 */
router.get('/list', (req, res) => {
    res.json({
        cities: Object.values(CITIES),
        current: currentCity
    });
});

module.exports = router;
