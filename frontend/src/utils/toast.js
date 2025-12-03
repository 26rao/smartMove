import { toast } from 'react-toastify';

/**
 * Toast Notification Utility
 * Provides consistent error, success, info, and warning notifications
 */

export const showSuccess = (message, options = {}) => {
    toast.success(message, {
        position: 'top-right',
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        ...options
    });
};

export const showError = (message, options = {}) => {
    toast.error(message, {
        position: 'top-right',
        autoClose: 5000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        ...options
    });
};

export const showInfo = (message, options = {}) => {
    toast.info(message, {
        position: 'top-right',
        autoClose: 4000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        ...options
    });
};

export const showWarning = (message, options = {}) => {
    toast.warning(message, {
        position: 'top-right',
        autoClose: 4000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        ...options
    });
};

// Custom toast for route suggestions
export const showRouteAlert = (message, onSwitch) => {
    toast.info(message, {
        position: 'bottom-center',
        autoClose: 10000,
        onClick: onSwitch,
        className: 'route-alert-toast'
    });
};

// Listen for API errors
if (typeof window !== 'undefined') {
    window.addEventListener('api:error', (event) => {
        const { message, status } = event.detail;

        // Don't show toast for certain status codes
        if (status === 401) return; // Handle auth separately

        showError(message);
    });
}

export default {
    success: showSuccess,
    error: showError,
    info: showInfo,
    warning: showWarning,
    routeAlert: showRouteAlert
};
