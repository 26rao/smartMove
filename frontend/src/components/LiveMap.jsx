import React, { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import HeatmapLayer from './HeatmapLayer';
import './LiveMap.css';

// Fix for default marker icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom vehicle icons based on speed
const createVehicleIcon = (speed) => {
    let color = '#10b981'; // Fast (green)
    if (speed < 30) color = '#ef4444'; // Slow (red)
    else if (speed < 60) color = '#f59e0b'; // Medium (orange)

    return new L.Icon({
        iconUrl: 'data:image/svg+xml;base64,' + btoa(`
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="32" height="32">
          <circle cx="12" cy="12" r="10" fill="${color}" stroke="#fff" stroke-width="2"/>
          <path d="M12 8 L16 12 L12 16 L8 12 Z" fill="#fff"/>
        </svg>
      `),
        iconSize: [32, 32],
        iconAnchor: [16, 16],
        popupAnchor: [0, -16],
    });
};

// Component to handle map center changes
const MapCenterController = ({ center }) => {
    const map = useMap();

    useEffect(() => {
        if (center) {
            map.setView([center.lat, center.lon], 13, {
                animate: true,
                duration: 1
            });
        }
    }, [center, map]);

    return null;
};

const LiveMap = ({
    vehicles,
    showHeatmap = false,
    fullscreen = false,
    center = null,
    trafficSnapshot = null
}) => {
    // Default center (can be adjusted based on your location)
    const defaultCenter = center
        ? [center.lat, center.lon]
        : [28.6139, 77.2090]; // Delhi, India
    const defaultZoom = center ? 13 : 12;

    // Prepare heatmap points
    const heatmapPoints = vehicles.map(v => ({
        lat: v.lat,
        lon: v.lon,
        intensity: v.speed ? (100 - v.speed) / 100 : 0.5 // Higher intensity for slower vehicles
    }));

    return (
        <div className={`map-container ${fullscreen ? 'fullscreen' : 'card-glass'}`}>
            {!fullscreen && (
                <div className="map-header">
                    <div className="map-title">
                        🗺️ Live Traffic Map
                    </div>
                    <div className="map-legend-inline">
                        <div className="legend-item">
                            <div className="legend-dot" style={{ background: '#10b981' }}></div>
                            <span>Fast</span>
                        </div>
                        <div className="legend-item">
                            <div className="legend-dot" style={{ background: '#f59e0b' }}></div>
                            <span>Medium</span>
                        </div>
                        <div className="legend-item">
                            <div className="legend-dot" style={{ background: '#ef4444' }}></div>
                            <span>Slow</span>
                        </div>
                    </div>
                </div>
            )}

            <MapContainer
                center={defaultCenter}
                zoom={defaultZoom}
                style={{ width: '100%', height: '100%' }}
                zoomControl={true}
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {/* Map Center Controller */}
                <MapCenterController center={center} />

                {/* Heatmap Layer */}
                {showHeatmap && <HeatmapLayer points={heatmapPoints} />}

                {/* Vehicle Markers */}
                {!showHeatmap && vehicles.map((vehicle) => (
                    <Marker
                        key={vehicle.vehicle_id}
                        position={[vehicle.lat, vehicle.lon]}
                        icon={createVehicleIcon(vehicle.speed || 0)}
                    >
                        <Popup>
                            <div style={{ padding: '8px' }}>
                                <strong>Vehicle ID:</strong> {vehicle.vehicle_id}<br />
                                <strong>Location:</strong> {vehicle.lat.toFixed(4)}, {vehicle.lon.toFixed(4)}<br />
                                <strong>Speed:</strong> {vehicle.speed ? `${vehicle.speed.toFixed(1)} km/h` : 'N/A'}
                            </div>
                        </Popup>
                    </Marker>
                ))}

                {/* City Traffic Marker (if city is selected) */}
                {center && trafficSnapshot && (
                    <Marker
                        position={[center.lat, center.lon]}
                        icon={new L.Icon({
                            iconUrl: 'data:image/svg+xml;base64,' + btoa(`
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="40" height="40">
                                  <circle cx="12" cy="12" r="10" fill="#667eea" stroke="#fff" stroke-width="2"/>
                                  <text x="12" y="16" text-anchor="middle" fill="#fff" font-size="12" font-weight="bold">📍</text>
                                </svg>
                            `),
                            iconSize: [40, 40],
                            iconAnchor: [20, 20],
                            popupAnchor: [0, -20],
                        })}
                    >
                        <Popup>
                            <div style={{ padding: '12px', minWidth: '200px' }}>
                                <h4 style={{ margin: '0 0 8px 0' }}>City Traffic</h4>
                                <strong>Current Speed:</strong> {trafficSnapshot.currentSpeed} km/h<br />
                                <strong>Free Flow:</strong> {trafficSnapshot.freeFlowSpeed} km/h<br />
                                <strong>Congestion:</strong> {trafficSnapshot.congestionLevel}%<br />
                                <strong>Status:</strong> <span style={{
                                    textTransform: 'uppercase',
                                    fontWeight: 'bold',
                                    color: trafficSnapshot.status === 'smooth' ? '#10b981' :
                                        trafficSnapshot.status === 'light' ? '#fbbf24' :
                                            trafficSnapshot.status === 'moderate' ? '#f59e0b' : '#ef4444'
                                }}>{trafficSnapshot.status}</span>
                            </div>
                        </Popup>
                    </Marker>
                )}
            </MapContainer>
        </div>
    );
};

export default LiveMap;


