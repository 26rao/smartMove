import polyline from '@mapbox/polyline';

/**
 * Decode polyline to array of [lat, lon] coordinates
 */
export function decodePolyline(encoded) {
    if (!encoded) return [];
    return polyline.decode(encoded);
}

/**
 * Encode coordinates to polyline string
 */
export function encodePolyline(coords) {
    if (!coords || coords.length === 0) return '';
    return polyline.encode(coords);
}

/**
 * Calculate progress along a route
 */
export function calculateProgress(currentPosition, routeCoordinates) {
    if (!currentPosition || !routeCoordinates || routeCoordinates.length === 0) {
        return 0;
    }

    // Find closest point on route
    let minDistance = Infinity;
    let closestIndex = 0;

    routeCoordinates.forEach((coord, index) => {
        const distance = getDistance(
            currentPosition.lat,
            currentPosition.lon,
            coord[0],
            coord[1]
        );

        if (distance < minDistance) {
            minDistance = distance;
            closestIndex = index;
        }
    });

    // Calculate progress percentage
    const progress = (closestIndex / routeCoordinates.length) * 100;
    return Math.min(100, Math.max(0, progress));
}

/**
 * Calculate distance between two points (Haversine formula)
 */
export function getDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Earth's radius in km
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);

    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

function toRad(degrees) {
    return degrees * (Math.PI / 180);
}

/**
 * Format ETA (seconds to human-readable)
 */
export function formatETA(seconds) {
    if (!seconds || seconds <= 0) return 'N/A';

    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);

    if (hours > 0) {
        return `${hours}h ${minutes}m`;
    }
    return `${minutes} min`;
}

/**
 * Format distance (meters to human-readable)
 */
export function formatDistance(meters) {
    if (!meters || meters <= 0) return 'N/A';

    if (meters < 1000) {
        return `${Math.round(meters)} m`;
    }
    return `${(meters / 1000).toFixed(1)} km`;
}

/**
 * Animate marker along a path
 */
export function animateMarker(marker, path, duration = 5000, onProgress = null) {
    if (!marker || !path || path.length === 0) return;

    let index = 0;
    const interval = duration / path.length;
    let animationId = null;

    const animate = () => {
        if (index < path.length) {
            const coord = path[index];
            marker.setLatLng([coord[0], coord[1]]);

            if (onProgress) {
                const progress = (index / path.length) * 100;
                onProgress(progress, coord);
            }

            index++;
            animationId = setTimeout(animate, interval);
        }
    };

    animate();

    // Return function to stop animation
    return () => {
        if (animationId) {
            clearTimeout(animationId);
        }
    };
}

/**
 * Get route color based on congestion score
 */
export function getRouteColor(congestionScore) {
    if (congestionScore < 20) return '#10b981'; // Green - low
    if (congestionScore < 40) return '#3b82f6'; // Blue - moderate
    if (congestionScore < 60) return '#f59e0b'; // Orange - medium
    if (congestionScore < 80) return '#ef4444'; // Red - high
    return '#991b1b'; // Dark red - severe
}

/**
 * Get congestion label
 */
export function getCongestionLabel(score) {
    if (score < 20) return 'Low';
    if (score < 40) return 'Moderate';
    if (score < 60) return 'Medium';
    if (score < 80) return 'High';
    return 'Severe';
}

/**
 * Interpolate position along route for smooth animation
 */
export function interpolatePosition(start, end, progress) {
    const lat = start[0] + (end[0] - start[0]) * progress;
    const lon = start[1] + (end[1] - start[1]) * progress;
    return [lat, lon];
}
