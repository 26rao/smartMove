import { createContext, useContext, useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import notify from '../utils/notifications.jsx';

const AppContext = createContext();

const SOCKET_URL = 'http://localhost:5000';

export const AppProvider = ({ children }) => {
    const [vehicles, setVehicles] = useState([]);
    const [congestionScore, setCongestionScore] = useState(0);
    const [congestionHistory, setCongestionHistory] = useState([0]);
    const [isConnected, setIsConnected] = useState(false);
    const [socket, setSocket] = useState(null);
    const [vehicleHistory, setVehicleHistory] = useState([]);

    useEffect(() => {
        // Initialize Socket.IO connection
        const newSocket = io(SOCKET_URL, {
            transports: ['websocket', 'polling'],
            reconnection: true,
            reconnectionDelay: 1000,
            reconnectionAttempts: 5,
        });

        // Connection event handlers
        newSocket.on('connect', () => {
            console.log('✅ Connected to backend');
            setIsConnected(true);
            notify.success('Connected to SmartMove backend', { autoClose: 2000 });
        });

        newSocket.on('disconnect', () => {
            console.log('❌ Disconnected from backend');
            setIsConnected(false);
            notify.warning('Disconnected from backend');
        });

        newSocket.on('connect_error', (error) => {
            console.error('Connection error:', error);
            setIsConnected(false);
            notify.error('Failed to connect to backend');
        });

        // Data event handlers
        newSocket.on('vehicle_update', (data) => {
            if (data && Array.isArray(data.vehicles)) {
                setVehicles(data.vehicles);
            } else if (data && data.vehicle_id) {
                // Single vehicle update
                setVehicles((prev) => {
                    const index = prev.findIndex((v) => v.vehicle_id === data.vehicle_id);
                    if (index !== -1) {
                        const updated = [...prev];
                        updated[index] = data;
                        return updated;
                    }
                    return [...prev, data];
                });
            }
        });

        newSocket.on('congestion_update', (data) => {
            if (data && typeof data.score !== 'undefined') {
                const score = Math.round(data.score);
                setCongestionScore(score);
                setCongestionHistory((prev) => {
                    const updated = [...prev, score];
                    return updated.slice(-20);
                });
            }
        });

        setSocket(newSocket);

        return () => {
            newSocket.close();
        };
    }, []);

    // Store vehicle history for analytics
    useEffect(() => {
        if (vehicles.length > 0) {
            setVehicleHistory((prev) => {
                const newEntry = {
                    timestamp: Date.now(),
                    count: vehicles.length,
                    avgSpeed: vehicles.reduce((sum, v) => sum + (v.speed || 0), 0) / vehicles.length,
                    congestion: congestionScore,
                };
                const updated = [...prev, newEntry];
                // Keep last 100 entries (for analytics)
                return updated.slice(-100);
            });
        }
    }, [vehicles, congestionScore]);

    const value = {
        vehicles,
        congestionScore,
        congestionHistory,
        isConnected,
        socket,
        vehicleHistory,
        // Computed values
        totalVehicles: vehicles.length,
        avgSpeed: vehicles.length > 0
            ? Math.round(vehicles.reduce((sum, v) => sum + (v.speed || 0), 0) / vehicles.length)
            : 0,
        activeRoutes: new Set(vehicles.map(v => v.route || 'unknown')).size,
    };

    return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = () => {
    const context = useContext(AppContext);
    if (!context) {
        throw new Error('useApp must be used within AppProvider');
    }
    return context;
};
