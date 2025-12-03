import { createContext, useContext, useState, useEffect } from 'react';
import { CITIES, getCityById } from '../config';
import apiClient from '../utils/apiClient';
import toast from '../utils/toast';

const CityContext = createContext();

export const CityProvider = ({ children }) => {
    const [selectedCity, setSelectedCity] = useState(null);
    const [isLoadingCity, setIsLoadingCity] = useState(false);
    const [cityError, setCityError] = useState(null);

    // Load city from localStorage on mount
    useEffect(() => {
        const storedCityId = localStorage.getItem('selectedCity');
        if (storedCityId && CITIES[storedCityId]) {
            const city = CITIES[storedCityId];
            setSelectedCity(city);
            notifyBackend(storedCityId);
        } else {
            // Default to Bangalore
            const defaultCity = CITIES.bangalore;
            setSelectedCity(defaultCity);
            localStorage.setItem('selectedCity', defaultCity.id);
            notifyBackend(defaultCity.id);
        }
    }, []);

    // Notify backend when city changes
    const notifyBackend = async (cityId) => {
        try {
            await apiClient.post('/api/city/select', { cityId });
        } catch (error) {
            // Error already handled by apiClient
        }
    };

    const selectCity = async (cityId) => {
        setIsLoadingCity(true);
        setCityError(null);

        try {
            const city = getCityById(cityId);

            // Notify backend
            await notifyBackend(cityId);

            // Update state
            setSelectedCity(city);
            localStorage.setItem('selectedCity', cityId);

            // Show success toast
            toast.success(`Switched to ${city.name}`);

            // Emit custom event for other components
            window.dispatchEvent(new CustomEvent('city:changed', {
                detail: { city }
            }));

        } catch (error) {
            const errorMsg = 'Failed to switch city. Please try again.';
            setCityError(errorMsg);
            toast.error(errorMsg);
        } finally {
            setIsLoadingCity(false);
        }
    };

    const value = {
        selectedCity,
        selectCity,
        isLoadingCity,
        cityError,
        allCities: Object.values(CITIES)
    };

    return (
        <CityContext.Provider value={value}>
            {children}
        </CityContext.Provider>
    );
};

export const useCity = () => {
    const context = useContext(CityContext);
    if (!context) {
        throw new Error('useCity must be used within CityProvider');
    }
    return context;
};
