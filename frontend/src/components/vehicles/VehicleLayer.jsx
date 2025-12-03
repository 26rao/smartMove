/**
 * Vehicle Layer Component
 * 
 * Renders vehicles on the map with smooth animations
 * Vehicles move along actual road networks
 */

import { useEffect, useState } from 'react';
import { Marker, Polyline } from 'react-leaflet';
import L from 'leaflet';
import './VehicleLayer.css';

const VehicleLayer = ({ vehicles, showPaths = false }) => {
    const [animatedVehicles, setAnimatedVehicles] = useState({});

    useEffect(() => {
        // Smooth transition for vehicle positions
        vehicles.forEach(vehicle => {
            setAnimatedVehicles(prev => ({
                ...prev,
                [vehicle.vehicleId]: {
                    ...vehicle,
                    prevLat: prev[vehicle.vehicleId]?.lat || vehicle.lat,
                    prevLon: prev[vehicle.vehicleId]?.lon || vehicle.lon
                }
            }));
        });

        // Remove vehicles that no longer exist
        setAnimatedVehicles(prev => {
            const vehicleIds = new Set(vehicles.map(v => v.vehicleId));
            const filtered = {};
            Object.keys(prev).forEach(id => {
                if (vehicleIds.has(id)) {
                    filtered[id] = prev[id];
                }
            });
            return filtered;
        });
    }, [vehicles]);

    const getVehicleIcon = (type, heading) => {
        const icons = {
            car: '🚗',
            bus: '🚌',
            auto: '🛺',
            bike: '🏍️',
            truck: '🚚'
        };

        const emoji = icons[type] || '🚗';

        return L.divIcon({
            html: `
                <div class="vehicle-marker-container" style="transform: rotate(${heading}deg);">
                    <div class="vehicle-emoji">${emoji}</div>
                </div>
            `,
            className: 'vehicle-marker',
            iconSize: [32, 32],
            iconAnchor: [16, 16]
        });
    };

    const getVehicleColor = (type) => {
        const colors = {
            car: '#667eea',
            bus: '#f59e0b',
            auto: '#10b981',
            bike: '#ef4444',
            truck: '#8b5cf6'
        };
        return colors[type] || '#667eea';
    };

    return (
        <>
            {Object.values(animatedVehicles).map(vehicle => (
                <Marker
                    key={vehicle.vehicleId}
                    position={[vehicle.lat, vehicle.lon]}
                    icon={getVehicleIcon(vehicle.type, vehicle.heading)}
                    title={`${vehicle.vehicleId} - ${vehicle.speed.toFixed(0)} km/h`}
                >
                    {showPaths && vehicle.path && vehicle.path.length > 1 && (
                        <Polyline
                            positions={vehicle.path}
                            pathOptions={{
                                color: getVehicleColor(vehicle.type),
                                weight: 3,
                                opacity: 0.4,
                                dashArray: '5, 10'
                            }}
                        />
                    )}
                </Marker>
            ))}
        </>
    );
};

export default VehicleLayer;
