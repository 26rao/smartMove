import { useState } from 'react';
import { Search, MapPin } from 'lucide-react';
import axios from 'axios';
import PageContainer from '../components/PageContainer';
import RouteCard from '../components/Routes/RouteCard';
import RoutePreview from '../components/Routes/RoutePreview';
import DirectionsPanel from '../components/Routes/DirectionsPanel';
import JourneyTracker from '../components/Routes/JourneyTracker';
import { searchAddress } from '../utils/geocoding';
import notify from '../utils/notifications.jsx';
import './RoutesPage.css';

const RoutesPage = () => {
    const [source, setSource] = useState('');
    const [destination, setDestination] = useState('');
    const [sourceCoords, setSourceCoords] = useState(null);
    const [destCoords, setDestCoords] = useState(null);
    const [sourceSuggestions, setSourceSuggestions] = useState([]);
    const [destSuggestions, setDestSuggestions] = useState([]);
    const [routes, setRoutes] = useState([]);
    const [selectedRoute, setSelectedRoute] = useState(null);
    const [loading, setLoading] = useState(false);
    const [journeyMarker, setJourneyMarker] = useState(null);
    const [prefer, setPrefer] = useState('fastest');

    // Search for source address
    const handleSourceSearch = async (query) => {
        setSource(query);
        if (query.length >= 3) {
            const suggestions = await searchAddress(query);
            setSourceSuggestions(suggestions);
        } else {
            setSourceSuggestions([]);
        }
    };

    // Search for destination address
    const handleDestSearch = async (query) => {
        setDestination(query);
        if (query.length >= 3) {
            const suggestions = await searchAddress(query);
            setDestSuggestions(suggestions);
        } else {
            setDestSuggestions([]);
        }
    };

    // Select source
    const selectSource = (suggestion) => {
        setSource(suggestion.name);
        setSourceCoords({ lat: suggestion.lat, lon: suggestion.lon });
        setSourceSuggestions([]);
    };

    // Select destination
    const selectDestination = (suggestion) => {
        setDestination(suggestion.name);
        setDestCoords({ lat: suggestion.lat, lon: suggestion.lon });
        setDestSuggestions([]);
    };

    // Plan routes
    const planRoutes = async () => {
        if (!sourceCoords || !destCoords) {
            notify.warning('Please select both source and destination');
            return;
        }

        setLoading(true);
        try {
            const response = await axios.post('http://localhost:5000/api/routes/plan', {
                src: sourceCoords,
                dest: destCoords,
                prefer
            });

            setRoutes(response.data.routes);
            if (response.data.routes.length > 0) {
                setSelectedRoute(response.data.routes[0]);
                notify.success(`Found ${response.data.routes.length} route(s)`);
            }
        } catch (error) {
            console.error('Route planning error:', error);
            notify.error('Failed to plan routes');
        } finally {
            setLoading(false);
        }
    };

    return (
        <PageContainer
            title="Routes"
            subtitle="Plan your journey with traffic-aware routing"
        >
            <div className="routes-container">
                {/* Search Panel */}
                <div className="search-panel">
                    <div className="search-inputs">
                        <div className="input-group">
                            <label>Source</label>
                            <div className="autocomplete-wrapper">
                                <input
                                    type="text"
                                    placeholder="Enter starting point..."
                                    value={source}
                                    onChange={(e) => handleSourceSearch(e.target.value)}
                                />
                                {sourceSuggestions.length > 0 && (
                                    <div className="suggestions">
                                        {sourceSuggestions.map((sug, i) => (
                                            <div
                                                key={i}
                                                className="suggestion"
                                                onClick={() => selectSource(sug)}
                                            >
                                                <MapPin size={16} />
                                                {sug.name}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="input-group">
                            <label>Destination</label>
                            <div className="autocomplete-wrapper">
                                <input
                                    type="text"
                                    placeholder="Enter destination..."
                                    value={destination}
                                    onChange={(e) => handleDestSearch(e.target.value)}
                                />
                                {destSuggestions.length > 0 && (
                                    <div className="suggestions">
                                        {destSuggestions.map((sug, i) => (
                                            <div
                                                key={i}
                                                className="suggestion"
                                                onClick={() => selectDestination(sug)}
                                            >
                                                <MapPin size={16} />
                                                {sug.name}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="input-group">
                            <label>Preference</label>
                            <select value={prefer} onChange={(e) => setPrefer(e.target.value)}>
                                <option value="fastest">Fastest Route</option>
                                <option value="least_congested">Least Congested</option>
                            </select>
                        </div>

                        <button
                            className="plan-btn"
                            onClick={planRoutes}
                            disabled={loading || !sourceCoords || !destCoords}
                        >
                            <Search size={20} />
                            {loading ? 'Planning...' : 'Plan Route'}
                        </button>
                    </div>

                    {/* Route Alternatives */}
                    {routes.length > 0 && (
                        <div className="routes-list">
                            <h3>Route Alternatives</h3>
                            {routes.map((route, index) => (
                                <RouteCard
                                    key={route.id}
                                    route={route}
                                    index={index}
                                    isSelected={selectedRoute?.id === route.id}
                                    onSelect={setSelectedRoute}
                                />
                            ))}
                        </div>
                    )}
                </div>

                {/* Map and Directions */}
                <div className="preview-panel">
                    <div className="map-section">
                        <RoutePreview
                            routes={routes}
                            selectedRoute={selectedRoute}
                            journeyMarker={journeyMarker}
                        />
                    </div>

                    {selectedRoute && (
                        <div className="details-section">
                            <DirectionsPanel route={selectedRoute} />
                            <JourneyTracker
                                route={selectedRoute}
                                onMarkerUpdate={setJourneyMarker}
                                onJourneyEnd={() => setJourneyMarker(null)}
                            />
                        </div>
                    )}
                </div>
            </div>
        </PageContainer>
    );
};

export default RoutesPage;
