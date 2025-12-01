import { useState } from 'react';
import PageContainer from '../components/PageContainer';
import { MapPin, Navigation, Clock } from 'lucide-react';
import axios from 'axios';
import './RoutesPage.css';

const RoutesPage = () => {
    const [startPoint, setStartPoint] = useState('');
    const [endPoint, setEndPoint] = useState('');
    const [routes, setRoutes] = useState([]);
    const [loading, setLoading] = useState(false);

    const calculateRoutes = async () => {
        setLoading(true);
        try {
            const response = await axios.post('http://localhost:5000/api/routes/optimize', {
                start: startPoint,
                end: endPoint
            });
            setRoutes(response.data.routes);
        } catch (error) {
            console.error('Error calculating routes:', error);
            // Fallback to mock data if API fails
            const mockRoutes = [
                {
                    id: 1,
                    name: 'Fastest Route',
                    distance: '12.5 km',
                    duration: '18 min',
                    congestion: 'Low',
                    color: '#10b981',
                },
                {
                    id: 2,
                    name: 'Shortest Route',
                    distance: '10.2 km',
                    duration: '22 min',
                    congestion: 'Medium',
                    color: '#f59e0b',
                },
                {
                    id: 3,
                    name: 'Least Congested',
                    distance: '14.8 km',
                    duration: '20 min',
                    congestion: 'Very Low',
                    color: '#667eea',
                },
            ];
            setRoutes(mockRoutes);
        } finally {
            setLoading(false);
        }
    };

    return (
        <PageContainer
            title="Route Optimization"
            subtitle="Find the best route based on real-time traffic"
        >
            <div className="routes-container">
                {/* Input Section */}
                <div className="route-input-section glass">
                    <h3 className="section-title">Plan Your Route</h3>

                    <div className="input-group">
                        <div className="input-wrapper">
                            <MapPin size={20} className="input-icon" />
                            <input
                                type="text"
                                placeholder="Starting point"
                                value={startPoint}
                                onChange={(e) => setStartPoint(e.target.value)}
                                className="route-input"
                            />
                        </div>

                        <div className="input-wrapper">
                            <Navigation size={20} className="input-icon" />
                            <input
                                type="text"
                                placeholder="Destination"
                                value={endPoint}
                                onChange={(e) => setEndPoint(e.target.value)}
                                className="route-input"
                            />
                        </div>
                    </div>

                    <button
                        onClick={calculateRoutes}
                        disabled={!startPoint || !endPoint || loading}
                        className="calculate-btn"
                    >
                        <Navigation size={18} />
                        {loading ? 'Calculating...' : 'Calculate Routes'}
                    </button>
                </div>

                {/* Routes Results */}
                {routes.length > 0 && (
                    <div className="routes-results">
                        <h3 className="section-title">Available Routes</h3>
                        <div className="routes-grid">
                            {routes.map((route) => (
                                <div key={route.id} className="route-card glass">
                                    <div className="route-header">
                                        <div
                                            className="route-indicator"
                                            style={{ background: route.color }}
                                        ></div>
                                        <h4 className="route-name">{route.name}</h4>
                                    </div>

                                    <div className="route-details">
                                        <div className="route-stat">
                                            <MapPin size={16} />
                                            <span>{route.distance}</span>
                                        </div>
                                        <div className="route-stat">
                                            <Clock size={16} />
                                            <span>{route.duration}</span>
                                        </div>
                                        <div className="route-stat">
                                            <div
                                                className="congestion-badge"
                                                style={{
                                                    background:
                                                        route.congestion === 'Low' || route.congestion === 'Very Low'
                                                            ? '#10b981'
                                                            : route.congestion === 'Medium'
                                                                ? '#f59e0b'
                                                                : '#ef4444',
                                                }}
                                            >
                                                {route.congestion}
                                            </div>
                                        </div>
                                    </div>

                                    <button className="select-route-btn">
                                        Select Route
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Info Section */}
                <div className="route-info glass">
                    <h4>🚀 Smart Route Optimization</h4>
                    <p>
                        Our AI-powered routing system analyzes real-time traffic data to suggest
                        the best routes based on your preferences:
                    </p>
                    <ul>
                        <li><strong>Fastest Route:</strong> Minimizes travel time</li>
                        <li><strong>Shortest Route:</strong> Minimizes distance</li>
                        <li><strong>Least Congested:</strong> Avoids traffic hotspots</li>
                    </ul>
                </div>
            </div>
        </PageContainer>
    );
};

export default RoutesPage;
