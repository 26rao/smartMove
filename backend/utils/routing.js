const axios = require('axios');
const polyline = require('@mapbox/polyline');

const OSRM_URL = process.env.OSRM_URL || 'https://router.project-osrm.org';

/**
 * Call OSRM Directions API
 */
async function callOSRMDirections(src, dest) {
    const coordinates = `${src.lon},${src.lat};${dest.lon},${dest.lat}`;
    const url = `${OSRM_URL}/route/v1/driving/${coordinates}`;

    try {
        const response = await axios.get(url, {
            params: {
                alternatives: true,
                steps: true,
                geometries: 'geojson',
                overview: 'full',
                annotations: true
            },
            timeout: 10000
        });

        if (!response.data.routes || response.data.routes.length === 0) {
            throw new Error('No routes found');
        }

        return response.data.routes;
    } catch (error) {
        console.error('OSRM Directions API error:', error.message);
        throw error;
    }
}

/**
 * Compute congestion score using ML model
 * Integrates with existing SmartMove congestion prediction
 */
async function computeCongestionScore(route, activeVehicles) {
    try {
        // If we have active vehicles, use ML model
        if (activeVehicles && activeVehicles.length > 0) {
            // Call ML model service
            const modelResponse = await axios.post('http://localhost:8000/predict', {
                vehicles: activeVehicles
            }, { timeout: 5000 });

            const baseCongestion = modelResponse.data.congestion_score || 0;

            // Adjust based on route distance (longer routes may have varying congestion)
            const distanceKm = route.distance / 1000;
            const distanceFactor = Math.min(1.2, 1 + (distanceKm / 100)); // Max 20% increase

            return Math.min(100, Math.round(baseCongestion * distanceFactor));
        }

        // Fallback: estimate based on route characteristics
        const duration = route.duration;
        const distance = route.distance;
        const avgSpeed = (distance / duration) * 3.6; // m/s to km/h

        // Lower speed = higher congestion
        if (avgSpeed < 20) return 80;
        if (avgSpeed < 40) return 50;
        if (avgSpeed < 60) return 25;
        return 10;

    } catch (error) {
        console.warn('ML model unavailable, using fallback congestion:', error.message);
        // Fallback estimation
        return Math.floor(Math.random() * 30) + 10; // 10-40% random
    }
}

/**
 * Adjust ETA based on congestion
 */
function adjustETAForCongestion(baseDuration, congestionScore) {
    // Add penalty based on congestion (0-50% increase)
    const penalty = (congestionScore / 100) * 0.5;
    return Math.round(baseDuration * (1 + penalty));
}

/**
 * Normalize route to standard format
 */
function normalizeRoute(route, index, congestionScore) {
    const routeId = `route-${Date.now()}-${index}`;

    // Extract steps
    const steps = [];
    if (route.legs && route.legs[0] && route.legs[0].steps) {
        route.legs[0].steps.forEach(step => {
            steps.push({
                instruction: step.maneuver?.modifier
                    ? `${step.maneuver.type} ${step.maneuver.modifier}`
                    : step.name || 'Continue',
                distance_m: Math.round(step.distance),
                duration_s: Math.round(step.duration),
                lat: step.maneuver?.location?.[1] || 0,
                lon: step.maneuver?.location?.[0] || 0
            });
        });
    }

    // Get geometry
    const geometry = route.geometry || null;

    // Encode polyline if geometry is GeoJSON
    let encodedPolyline = '';
    if (geometry && geometry.coordinates) {
        const coords = geometry.coordinates.map(coord => [coord[1], coord[0]]); // [lat, lon]
        encodedPolyline = polyline.encode(coords);
    }

    // Adjust duration for congestion
    const adjustedDuration = adjustETAForCongestion(route.duration, congestionScore);

    return {
        id: routeId,
        distance_m: Math.round(route.distance),
        duration_s: Math.round(route.duration),
        adjusted_duration_s: adjustedDuration,
        congestion_score: congestionScore,
        polyline: encodedPolyline,
        geometry: geometry,
        steps: steps,
        source: 'osrm'
    };
}

/**
 * Get route alternatives with ML-based traffic awareness
 */
async function getRouteAlternatives(src, dest, options = {}) {
    const { activeVehicles = [] } = options;

    try {
        console.log('🗺️  Fetching routes from OSRM...');
        const osrmRoutes = await callOSRMDirections(src, dest);

        // Compute congestion for each route using ML model
        const routesWithCongestion = await Promise.all(
            osrmRoutes.map(async (route, index) => {
                const congestion = await computeCongestionScore(route, activeVehicles);
                return normalizeRoute(route, index, congestion);
            })
        );

        // Sort by preference
        if (options.prefer === 'least_congested') {
            routesWithCongestion.sort((a, b) => a.congestion_score - b.congestion_score);
        } else {
            // Default: sort by adjusted duration (fastest with traffic)
            routesWithCongestion.sort((a, b) => a.adjusted_duration_s - b.adjusted_duration_s);
        }

        return {
            routes: routesWithCongestion,
            source: 'osrm-ml',
            timestamp: Date.now()
        };

    } catch (error) {
        console.error('❌ Routing failed:', error.message);
        throw new Error('Failed to get route alternatives');
    }
}

/**
 * Decode polyline to coordinates
 */
function decodePolyline(encoded) {
    return polyline.decode(encoded);
}

module.exports = {
    getRouteAlternatives,
    decodePolyline,
    computeCongestionScore,
    normalizeRoute
};
