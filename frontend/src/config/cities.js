export const CITIES = {
    bangalore: {
        id: 'bangalore',
        name: 'Bangalore',
        state: 'Karnataka',
        center: { lat: 12.9716, lon: 77.5946 },
        zoom: 12,
        bounds: {
            north: 13.1,
            south: 12.8,
            east: 77.8,
            west: 77.4
        },
        icon: '🏙️',
        description: 'Silicon Valley of India'
    },
    delhi: {
        id: 'delhi',
        name: 'New Delhi',
        state: 'Delhi',
        center: { lat: 28.6139, lon: 77.2090 },
        zoom: 11,
        bounds: {
            north: 28.9,
            south: 28.4,
            east: 77.4,
            west: 76.9
        },
        icon: '🏛️',
        description: 'Capital of India'
    },
    mumbai: {
        id: 'mumbai',
        name: 'Mumbai',
        state: 'Maharashtra',
        center: { lat: 19.0760, lon: 72.8777 },
        zoom: 11,
        bounds: {
            north: 19.3,
            south: 18.9,
            east: 73.0,
            west: 72.7
        },
        icon: '🌆',
        description: 'Financial Capital'
    },
    hyderabad: {
        id: 'hyderabad',
        name: 'Hyderabad',
        state: 'Telangana',
        center: { lat: 17.3850, lon: 78.4867 },
        zoom: 11,
        bounds: {
            north: 17.6,
            south: 17.2,
            east: 78.7,
            west: 78.3
        },
        icon: '💎',
        description: 'City of Pearls'
    },
    chennai: {
        id: 'chennai',
        name: 'Chennai',
        state: 'Tamil Nadu',
        center: { lat: 13.0827, lon: 80.2707 },
        zoom: 11,
        bounds: {
            north: 13.3,
            south: 12.9,
            east: 80.5,
            west: 80.1
        },
        icon: '🏖️',
        description: 'Gateway to South India'
    },
    pune: {
        id: 'pune',
        name: 'Pune',
        state: 'Maharashtra',
        center: { lat: 18.5204, lon: 73.8567 },
        zoom: 12,
        bounds: {
            north: 18.7,
            south: 18.4,
            east: 74.0,
            west: 73.7
        },
        icon: '🎓',
        description: 'Oxford of the East'
    },
    kolkata: {
        id: 'kolkata',
        name: 'Kolkata',
        state: 'West Bengal',
        center: { lat: 22.5726, lon: 88.3639 },
        zoom: 11,
        bounds: {
            north: 22.8,
            south: 22.4,
            east: 88.5,
            west: 88.2
        },
        icon: '🎭',
        description: 'Cultural Capital'
    },
    ahmedabad: {
        id: 'ahmedabad',
        name: 'Ahmedabad',
        state: 'Gujarat',
        center: { lat: 23.0225, lon: 72.5714 },
        zoom: 11,
        bounds: {
            north: 23.2,
            south: 22.9,
            east: 72.7,
            west: 72.4
        },
        icon: '🕌',
        description: 'Heritage City'
    }
};

export const getCityById = (id) => CITIES[id];
export const getAllCities = () => Object.values(CITIES);
export const getDefaultCity = () => CITIES.bangalore;
