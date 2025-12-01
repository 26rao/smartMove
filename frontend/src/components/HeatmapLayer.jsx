import { useEffect } from 'react';
import { useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet.heat';

const HeatmapLayer = ({ points, options = {} }) => {
    const map = useMap();

    useEffect(() => {
        if (!points || points.length === 0) return;

        // Convert points to format expected by leaflet.heat: [lat, lng, intensity]
        const heatPoints = points.map(point => [
            point.lat,
            point.lon,
            point.intensity || 0.5
        ]);

        // Default options
        const heatOptions = {
            radius: 25,
            blur: 15,
            maxZoom: 17,
            max: 1.0,
            gradient: {
                0.0: '#0000ff',
                0.3: '#00ff00',
                0.5: '#ffff00',
                0.7: '#ff9900',
                1.0: '#ff0000'
            },
            ...options
        };

        // Create heatmap layer
        const heatLayer = L.heatLayer(heatPoints, heatOptions);
        heatLayer.addTo(map);

        // Cleanup
        return () => {
            map.removeLayer(heatLayer);
        };
    }, [map, points, options]);

    return null;
};

export default HeatmapLayer;
