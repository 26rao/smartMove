import { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { io } from 'socket.io-client';
import PageContainer from '../components/PageContainer';
import SearchBar from '../components/SearchBar';
import LiveMap from '../components/LiveMap';
import { Layers, Filter } from 'lucide-react';
import './LiveMapPage.css';

const LiveMapPage = () => {
    const { vehicles, totalVehicles, congestionScore } = useApp();
    const [showHeatmap, setShowHeatmap] = useState(false);
    const [filterSpeed, setFilterSpeed] = useState('all');

    // City traffic state
    const [cityData, setCityData] = useState(null);
    const [cityTraffic, setCityTraffic] = useState(null);
    const [error, setError] = useState(null);

    const socketRef = useRef(null);
    const currentRoomRef = useRef(null);

    // Initialize Socket.IO for city traffic
    useEffect(() => {
        socketRef.current = io('http://localhost:5000', {
            transports: ['websocket', 'polling'],
        });

        socketRef.current.on('connect', () => {
            console.log('✅ Connected to city traffic socket');
        });

        socketRef.current.on('city:traffic:update', (data) => {
            console.log('📡 City traffic update:', data);
            setCityTraffic(data.snapshot);
        });

        return () => {
            if (currentRoomRef.current) {
                socketRef.current.emit('leave', currentRoomRef.current);
            }
            socketRef.current.disconnect();
        };
    }, []);

    // Handle city load from search
    const handleCityLoad = (data) => {
        // Leave previous room if any
        if (currentRoomRef.current) {
            socketRef.current.emit('leave', currentRoomRef.current);
        }

        // Join new city room
        const room = `city-${data.slug}`;
        socketRef.current.emit('join', room);
        currentRoomRef.current = room;

        // Update city data
        setCityData(data);
        setCityTraffic(data.snapshot);
        setError(null);

        console.log(`🏙️ Loaded city: ${data.city} (${data.slug})`);
        console.log(`📍 Coordinates: ${data.coords.lat}, ${data.coords.lon}`);
        console.log(`🚦 Traffic: ${data.snapshot.status} (${data.snapshot.congestionLevel}%)`);
    };

    const handleError = (errorMsg) => {
        setError(errorMsg);
        setTimeout(() => setError(null), 5000);
    };

    // Filter vehicles based on speed
    const filteredVehicles = filterSpeed === 'all'
        ? vehicles
        : vehicles.filter(v => {
            const speed = v.speed || 0;
            if (filterSpeed === 'slow') return speed < 30;
            if (filterSpeed === 'medium') return speed >= 30 && speed < 60;
            if (filterSpeed === 'fast') return speed >= 60;
            return true;
        });

    const actions = (
        <div className="map-controls">
            <button
                className={`control-btn ${showHeatmap ? 'active' : ''}`}
                onClick={() => setShowHeatmap(!showHeatmap)}
                title="Toggle Heatmap"
            >
                <Layers size={18} />
                <span>Heatmap</span>
            </button>
            <div className="filter-group">
                <Filter size={18} />
                <select
                    value={filterSpeed}
                    onChange={(e) => setFilterSpeed(e.target.value)}
                    className="filter-select"
                >
                    <option value="all">All Speeds</option>
                    <option value="slow">Slow (&lt;30 km/h)</option>
                    <option value="medium">Medium (30-60 km/h)</option>
                    <option value="fast">Fast (&gt;60 km/h)</option>
                </select>
            </div>
        </div>
    );

    return (
        <PageContainer
            title="Live Traffic Map"
            subtitle={cityData
                ? `${cityData.city} • Traffic: ${cityTraffic?.status || 'Loading...'}`
                : `Monitoring ${totalVehicles} vehicles • Congestion: ${congestionScore}%`
            }
            actions={actions}
        >
            {/* City Search */}
            <SearchBar onCityLoad={handleCityLoad} onError={handleError} />

            {/* Error Message */}
            {error && (
                <div className="error-message glass">
                    ⚠️ {error}
                </div>
            )}

            {/* City Traffic Info */}
            {cityData && cityTraffic && (
                <div className="city-traffic-info glass">
                    <div className="traffic-stat">
                        <span className="traffic-label">Current Speed</span>
                        <span className="traffic-value">{cityTraffic.currentSpeed} km/h</span>
                    </div>
                    <div className="traffic-stat">
                        <span className="traffic-label">Free Flow</span>
                        <span className="traffic-value">{cityTraffic.freeFlowSpeed} km/h</span>
                    </div>
                    <div className="traffic-stat">
                        <span className="traffic-label">Congestion</span>
                        <span className={`traffic-value status-${cityTraffic.status}`}>
                            {cityTraffic.congestionLevel}%
                        </span>
                    </div>
                    <div className="traffic-stat">
                        <span className="traffic-label">Status</span>
                        <span className={`traffic-badge status-${cityTraffic.status}`}>
                            {cityTraffic.status}
                        </span>
                    </div>
                </div>
            )}

            <div className="live-map-container">
                <LiveMap
                    vehicles={filteredVehicles}
                    showHeatmap={showHeatmap}
                    fullscreen={true}
                    center={cityData?.coords}
                    trafficSnapshot={cityTraffic}
                />

                {/* Map Legend */}
                <div className="map-legend glass">
                    <h4>Legend</h4>
                    <div className="legend-items">
                        <div className="legend-item">
                            <span className="legend-marker slow"></span>
                            <span>Slow (&lt;30 km/h)</span>
                        </div>
                        <div className="legend-item">
                            <span className="legend-marker medium"></span>
                            <span>Medium (30-60 km/h)</span>
                        </div>
                        <div className="legend-item">
                            <span className="legend-marker fast"></span>
                            <span>Fast (&gt;60 km/h)</span>
                        </div>
                    </div>
                </div>

                {/* Stats Overlay */}
                <div className="map-stats glass">
                    <div className="stat-item">
                        <span className="stat-label">Vehicles</span>
                        <span className="stat-value">{filteredVehicles.length}</span>
                    </div>
                    <div className="stat-item">
                        <span className="stat-label">Congestion</span>
                        <span className="stat-value">{congestionScore}%</span>
                    </div>
                </div>
            </div>
        </PageContainer>
    );
};

export default LiveMapPage;

