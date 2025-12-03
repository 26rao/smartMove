import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import HeatmapLayer from './HeatmapLayer';
import VehicleLayer from './vehicles/VehicleLayer';
import { useCity } from '../context/CityContext';
import './LiveMap.css';

// Fix for default marker icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Component to handle map center changes and zoom
const MapCenterController = ({ center, zoom }) => {
    const map = useMap();

    useEffect(() => {
        if (center) {
            map.setView([center.lat, center.lon], zoom || 13, {
                animate: true,
                duration: 1
            });
        }
    }, [center, zoom, map]);

    return null;
};

const LiveMap = ({ vehicles = [] }) => {
    const { selectedCity } = useCity();
    const [showHeatmap, setShowHeatmap] = useState(true);
    const [showVehiclePaths, setShowVehiclePaths] = useState(false);
    const [mapKey, setMapKey] = useState(0);

    // Reset map when city changes
    useEffect(() => {
        if (selectedCity) {
            setMapKey(prev => prev + 1);
        }
    }, [selectedCity?.id]);

    const defaultCenter = selectedCity?.center || { lat: 12.9716, lon: 77.5946 };
    const defaultZoom = selectedCity?.zoom || 12;

    return (
        <div className="live-map-container">
            {/* Map Controls */}
            <div className="map-controls">
                <button
                    className={`map-control-btn ${showHeatmap ? 'active' : ''}`}
                    onClick={() => setShowHeatmap(!showHeatmap)}
                    title="Toggle Heatmap"
                >
                    🌡️ Heatmap
                </button>
                <button
                    className={`map-control-btn ${showVehiclePaths ? 'active' : ''}`}
                    onClick={() => setShowVehiclePaths(!showVehiclePaths)}
                    title="Toggle Vehicle Paths"
                >
                    🛣️ Paths
                </button>
            </div>

            {/* Map */}
            <MapContainer
                key={mapKey}
                center={[defaultCenter.lat, defaultCenter.lon]}
                zoom={defaultZoom}
                className="leaflet-map"
                zoomControl={true}
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {/* Map Center Controller */}
                <MapCenterController center={defaultCenter} zoom={defaultZoom} />

                {/* Heatmap Layer */}
                {showHeatmap && vehicles.length > 0 && (
                    <HeatmapLayer vehicles={vehicles} />
                )}

                {/* Vehicle Layer with Road-Based Movement */}
                <VehicleLayer vehicles={vehicles} showPaths={showVehiclePaths} />
            </MapContainer>
        </div>
    );
};

export default LiveMap;
