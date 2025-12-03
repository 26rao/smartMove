import citiesData from './cities.json';

// Cities configuration
export const CITIES = citiesData.cities;

// API configuration
export const API_CONFIG = {
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
    timeout: 10000,
    retryAttempts: 3,
    retryDelay: 1000
};

// Map configuration
export const MAP_CONFIG = {
    defaultZoom: 12,
    minZoom: 8,
    maxZoom: 18,
    tileLayer: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
};

// Simulator configuration
export const SIMULATOR_CONFIG = {
    updateInterval: 500,
    maxVehicles: 20,
    vehicleTypes: ['car', 'bus', 'auto', 'bike', 'truck'],
    speedRanges: {
        car: { min: 20, max: 80 },
        bus: { min: 15, max: 60 },
        auto: { min: 10, max: 50 },
        bike: { min: 15, max: 70 },
        truck: { min: 20, max: 65 }
    }
};

// ML Model configuration
export const ML_CONFIG = {
    endpoint: 'http://localhost:8000/predict',
    timeout: 5000,
    batchSize: 10
};

// Theme configuration
export const THEME_CONFIG = {
    default: 'dark',
    storageKey: 'smartmove-theme'
};

// Helper functions
export const getCityById = (cityId) => {
    return CITIES[cityId] || CITIES.bangalore;
};

export const getAllCities = () => {
    return Object.values(CITIES);
};

export const getCityBounds = (cityId) => {
    const city = getCityById(cityId);
    return city.bounds;
};

export const getCityCenter = (cityId) => {
    const city = getCityById(cityId);
    return city.center;
};
