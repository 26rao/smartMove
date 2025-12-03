import axios from 'axios';
import { API_CONFIG } from '../config';

// Create axios instance with default config
const apiClient = axios.create({
    baseURL: API_CONFIG.baseURL,
    timeout: API_CONFIG.timeout,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Request interceptor
apiClient.interceptors.request.use(
    (config) => {
        // Add any auth tokens here if needed
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor with retry logic
apiClient.interceptors.response.use(
    (response) => response,
    async (error) => {
        const config = error.config;

        // Retry logic
        if (!config || !config.retry) {
            config.retry = 0;
        }

        if (config.retry < API_CONFIG.retryAttempts) {
            config.retry += 1;

            // Wait before retrying
            await new Promise(resolve =>
                setTimeout(resolve, API_CONFIG.retryDelay * config.retry)
            );

            return apiClient(config);
        }

        // Handle specific errors
        const errorMessage = getErrorMessage(error);

        // Emit custom event for error handling
        window.dispatchEvent(new CustomEvent('api:error', {
            detail: {
                message: errorMessage,
                status: error.response?.status,
                endpoint: config.url
            }
        }));

        return Promise.reject(error);
    }
);

// Helper function to get user-friendly error messages
function getErrorMessage(error) {
    if (error.code === 'ECONNABORTED') {
        return 'Request timeout. Please check your connection.';
    }

    if (!error.response) {
        return 'Network error. Please check your connection.';
    }

    const status = error.response.status;
    const data = error.response.data;

    switch (status) {
        case 400:
            return data?.message || 'Invalid request.';
        case 401:
            return 'Unauthorized. Please log in.';
        case 403:
            return 'Access denied.';
        case 404:
            return data?.message || 'Resource not found.';
        case 500:
            return 'Server error. Please try again later.';
        case 503:
            return 'Service unavailable. Please try again later.';
        default:
            return data?.message || 'Something went wrong.';
    }
}

export default apiClient;
