import { useEffect } from 'react';
import { MapContainer, TileLayer, Polyline, Marker, useMap } from 'react-leaflet';
import L from 'leaflet';
import { decodePolyline, getRouteColor } from '../../utils/routing';
import 'leaflet/dist/leaflet.css';
import './RoutePreview.css';

// Component to fit map bounds to routes
const FitBounds = ({ routes }) => {
    const map = useMap();

    useEffect(() => {
        if (routes && routes.length > 0) {
            const allCoords = [];
            routes.forEach(route => {
                if (route.polyline) {
                    const coords = decodePolyline(route.polyline);
                    allCoords.push(...coords);
                }
            });

            if (allCoords.length > 0) {
                const bounds = L.latLngBounds(allCoords);
                map.fitBounds(bounds, { padding: [50, 50] });
            }
        }
    }, [routes, map]);

    return null;
};

const RoutePreview = ({ routes, selectedRoute, journeyMarker }) => {
    const defaultCenter = [28.6139, 77.2090]; // Delhi

    return (
        <div className="route-preview">
            <MapContainer
                center={defaultCenter}
                zoom={13}
                style={{ height: '100%', width: '100%' }}
            >
                <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; OpenStreetMap contributors'
                />

                <FitBounds routes={routes} />

                {/* Render all routes */}
                {routes.map((route, index) => {
                    if (!route.polyline) return null;

                    const coords = decodePolyline(route.polyline);
                    const color = getRouteColor(route.congestion_score);
                    const isSelected = selectedRoute?.id === route.id;

                    return (
                        <Polyline
                            key={route.id}
                            positions={coords}
                            pathOptions={{
                                color: color,
                                weight: isSelected ? 6 : 4,
                                opacity: isSelected ? 1 : 0.6
                            }}
                        />
                    );
                })}

                {/* Journey marker (if active) */}
                {journeyMarker && (
                    <Marker
                        position={[journeyMarker.lat, journeyMarker.lon]}
                        icon={L.icon({
                            iconUrl: 'data:image/svg+xml;base64,' + btoa(`
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="32" height="32">
                                  <circle cx="12" cy="12" r="10" fill="#667eea" stroke="#fff" stroke-width="2"/>
                                  <circle cx="12" cy="12" r="4" fill="#fff"/>
                                </svg>
                            `),
                            iconSize: [32, 32],
                            iconAnchor: [16, 16]
                        })}
                    />
                )}
            </MapContainer>
        </div>
    );
};

export default RoutePreview;
