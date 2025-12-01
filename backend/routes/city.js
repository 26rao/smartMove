const express = require('express');
const router = express.Router();
const axios = require('axios');
const slugify = require('slugify');

// In-memory tracker for active city polling
const cityTrackers = new Map();

// Configuration
const TOMTOM_KEY = process.env.TOMTOM_KEY || '';
const CITY_POLL_MS = parseInt(process.env.CITY_POLL_MS) || 15000;

// Fallback coordinates for major Indian cities
const FALLBACK_CITIES = {
    'bangalore': { lat: 12.9716, lon: 77.5946 },
    'mumbai': { lat: 19.0760, lon: 72.8777 },
    'delhi': { lat: 28.7041, lon: 77.1025 },
    'new delhi': { lat: 28.6139, lon: 77.2090 },
    'chennai': { lat: 13.0827, lon: 80.2707 },
    'kolkata': { lat: 22.5726, lon: 88.3639 },
    'hyderabad': { lat: 17.3850, lon: 78.4867 },
    'pune': { lat: 18.5204, lon: 73.8567 }
};

// Geocode city name to coordinates
async function geocodeCity(cityName) {
    const normalizedCity = cityName.toLowerCase().trim();

    // Check fallback first
    if (FALLBACK_CITIES[normalizedCity]) {
        return {
            name: cityName,
            coords: FALLBACK_CITIES[normalizedCity]
        };
    }

    // Try TomTom geocoding if key is available
    if (TOMTOM_KEY) {
        try {
            const url = `https://api.tomtom.com/search/2/geocode/${encodeURIComponent(cityName)}.json`;
            const response = await axios.get(url, {
                params: { key: TOMTOM_KEY },
                timeout: 5000
            });

            if (response.data.results && response.data.results.length > 0) {
                const result = response.data.results[0];
                return {
                    name: result.address.freeformAddress || cityName,
                    coords: {
                        lat: result.position.lat,
                        lon: result.position.lon
                    }
                };
            }
        } catch (error) {
            console.warn('TomTom geocoding failed:', error.message);
        }
    }

    throw new Error('City not found');
}

// Fetch traffic data from TomTom
async function fetchTrafficData(lat, lon) {
    if (!TOMTOM_KEY) {
        // Return mock data if no API key
        return {
            currentSpeed: Math.floor(Math.random() * 60) + 20,
            freeFlowSpeed: 60,
            confidence: 0.8,
            coordinates: { lat, lon }
        };
    }

    try {
        const url = `https://api.tomtom.com/traffic/services/4/flowSegmentData/absolute/10/json`;
        const response = await axios.get(url, {
            params: {
                point: `${lat},${lon}`,
                key: TOMTOM_KEY
            },
            timeout: 5000
        });

        const data = response.data.flowSegmentData;
        return {
            currentSpeed: data.currentSpeed || 0,
            freeFlowSpeed: data.freeFlowSpeed || 60,
            confidence: data.confidence || 0,
            coordinates: data.coordinates || { lat, lon },
            roadClosure: data.roadClosure || false
        };
    } catch (error) {
        console.warn('TomTom traffic API failed:', error.message);
        // Return mock data on error
        return {
            currentSpeed: Math.floor(Math.random() * 60) + 20,
            freeFlowSpeed: 60,
            confidence: 0.5,
            coordinates: { lat, lon }
        };
    }
}

// Normalize traffic snapshot
function normalizeTrafficSnapshot(trafficData) {
    const congestionLevel = trafficData.currentSpeed / trafficData.freeFlowSpeed;
    let status = 'smooth';

    if (congestionLevel < 0.3) status = 'heavy';
    else if (congestionLevel < 0.6) status = 'moderate';
    else if (congestionLevel < 0.8) status = 'light';

    return {
        currentSpeed: Math.round(trafficData.currentSpeed),
        freeFlowSpeed: Math.round(trafficData.freeFlowSpeed),
        congestionLevel: Math.round(congestionLevel * 100),
        status,
        confidence: trafficData.confidence,
        coordinates: trafficData.coordinates,
        timestamp: Date.now()
    };
}

// Start polling for a city
function startCityPolling(slug, coords, io) {
    // Stop existing polling if any
    if (cityTrackers.has(slug)) {
        clearInterval(cityTrackers.get(slug).interval);
    }

    const pollCity = async () => {
        try {
            const trafficData = await fetchTrafficData(coords.lat, coords.lon);
            const snapshot = normalizeTrafficSnapshot(trafficData);

            // Broadcast to all clients in the city room
            io.to(`city-${slug}`).emit('city:traffic:update', {
                slug,
                snapshot,
                timestamp: Date.now()
            });

            console.log(`📡 Traffic update for ${slug}:`, snapshot.status);
        } catch (error) {
            console.error(`Error polling traffic for ${slug}:`, error.message);
        }
    };

    // Start polling
    const interval = setInterval(pollCity, CITY_POLL_MS);

    cityTrackers.set(slug, {
        coords,
        interval,
        startedAt: Date.now()
    });

    console.log(`🚀 Started polling for city: ${slug} (every ${CITY_POLL_MS}ms)`);
}

// GET /api/city?name=CityName
router.get('/', async (req, res) => {
    try {
        const { name } = req.query;

        if (!name) {
            return res.status(400).json({ error: 'City name is required' });
        }

        // Geocode the city
        const cityInfo = await geocodeCity(name);
        const slug = slugify(cityInfo.name, { lower: true, strict: true });

        // Fetch initial traffic snapshot
        const trafficData = await fetchTrafficData(cityInfo.coords.lat, cityInfo.coords.lon);
        const snapshot = normalizeTrafficSnapshot(trafficData);

        // Get Socket.IO instance from app
        const io = req.app.get('io');

        // Start polling if not already active
        if (!cityTrackers.has(slug)) {
            startCityPolling(slug, cityInfo.coords, io);
        }

        res.json({
            city: cityInfo.name,
            slug,
            coords: cityInfo.coords,
            snapshot,
            pollingInterval: CITY_POLL_MS
        });

    } catch (error) {
        console.error('City search error:', error);
        res.status(500).json({
            error: error.message || 'Failed to fetch city traffic data'
        });
    }
});

// GET /api/city/stop?slug=city-slug
router.get('/stop', (req, res) => {
    const { slug } = req.query;

    if (!slug) {
        return res.status(400).json({ error: 'City slug is required' });
    }

    if (cityTrackers.has(slug)) {
        clearInterval(cityTrackers.get(slug).interval);
        cityTrackers.delete(slug);
        console.log(`🛑 Stopped polling for city: ${slug}`);
        res.json({ message: `Polling stopped for ${slug}` });
    } else {
        res.status(404).json({ error: 'City tracker not found' });
    }
});

// GET /api/city/active - List active city trackers
router.get('/active', (req, res) => {
    const active = Array.from(cityTrackers.keys()).map(slug => ({
        slug,
        startedAt: cityTrackers.get(slug).startedAt,
        coords: cityTrackers.get(slug).coords
    }));

    res.json({ active, count: active.length });
});

module.exports = router;
