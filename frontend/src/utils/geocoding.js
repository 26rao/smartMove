import axios from 'axios';

// Popular Indian cities as fallback
const INDIAN_CITIES = [
    { name: 'New Delhi, India', lat: 28.6139, lon: 77.2090 },
    { name: 'Mumbai, Maharashtra, India', lat: 19.0760, lon: 72.8777 },
    { name: 'Bangalore, Karnataka, India', lat: 12.9716, lon: 77.5946 },
    { name: 'Hyderabad, Telangana, India', lat: 17.3850, lon: 78.4867 },
    { name: 'Chennai, Tamil Nadu, India', lat: 13.0827, lon: 80.2707 },
    { name: 'Kolkata, West Bengal, India', lat: 22.5726, lon: 88.3639 },
    { name: 'Pune, Maharashtra, India', lat: 18.5204, lon: 73.8567 },
    { name: 'Ahmedabad, Gujarat, India', lat: 23.0225, lon: 72.5714 },
    { name: 'Jaipur, Rajasthan, India', lat: 26.9124, lon: 75.7873 },
    { name: 'Lucknow, Uttar Pradesh, India', lat: 26.8467, lon: 80.9462 },
    { name: 'Chandigarh, India', lat: 30.7333, lon: 76.7794 },
    { name: 'Indore, Madhya Pradesh, India', lat: 22.7196, lon: 75.8577 },
    { name: 'Kochi, Kerala, India', lat: 9.9312, lon: 76.2673 },
    { name: 'Visakhapatnam, Andhra Pradesh, India', lat: 17.6868, lon: 83.2185 },
    { name: 'Bhopal, Madhya Pradesh, India', lat: 23.2599, lon: 77.4126 }
];

/**
 * Search for address using Nominatim (OpenStreetMap) - FREE, no API key
 * With fallback to Indian cities
 */
export async function searchAddress(query) {
    if (!query || query.trim().length < 2) {
        return [];
    }

    const searchQuery = query.toLowerCase();

    // First, search in Indian cities (instant, no API call)
    const localMatches = INDIAN_CITIES.filter(city =>
        city.name.toLowerCase().includes(searchQuery)
    );

    if (localMatches.length > 0) {
        return localMatches.slice(0, 5);
    }

    // If no local matches, try Nominatim
    try {
        const url = 'https://nominatim.openstreetmap.org/search';
        const response = await axios.get(url, {
            params: {
                q: query + ', India', // Restrict to India
                format: 'json',
                limit: 5,
                addressdetails: 1,
                countrycodes: 'in' // India only
            }
            // Removed User-Agent header - browsers don't allow it
        });

        if (response.data && response.data.length > 0) {
            return response.data.map(place => ({
                name: place.display_name,
                lat: parseFloat(place.lat),
                lon: parseFloat(place.lon)
            }));
        }

        // Fallback to showing all Indian cities if Nominatim fails
        return INDIAN_CITIES.slice(0, 5);
    } catch (error) {
        console.warn('Nominatim unavailable, using Indian cities:', error.message);
        // Return Indian cities as fallback
        return INDIAN_CITIES.slice(0, 5);
    }
}

/**
 * Reverse geocode coordinates to address using Nominatim
 */
export async function reverseGeocode(lat, lon) {
    try {
        const url = 'https://nominatim.openstreetmap.org/reverse';
        const response = await axios.get(url, {
            params: {
                lat,
                lon,
                format: 'json'
            }
        });

        if (response.data && response.data.display_name) {
            return response.data.display_name;
        }

        return `${lat.toFixed(4)}, ${lon.toFixed(4)}`;
    } catch (error) {
        console.warn('Reverse geocoding unavailable:', error.message);
        return `${lat.toFixed(4)}, ${lon.toFixed(4)}`;
    }
}

/**
 * Get all Indian cities for quick selection
 */
export function getIndianCities() {
    return INDIAN_CITIES;
}
