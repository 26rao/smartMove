import { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { useCity } from '../context/CityContext';
import PageContainer from '../components/PageContainer';
import StatsCard from '../components/StatsCard';
import CongestionChart from '../components/CongestionChart';
import VehicleList from '../components/VehicleList';
import LiveMap from '../components/LiveMap';
import SmartAlerts from '../components/SmartAlerts';
import AISuggestions from '../components/AISuggestions';
import LoadingSpinner from '../components/LoadingSpinner';
import { emitNotification } from '../components/NotificationCenter';
import './DashboardPage.css';

const DashboardPage = () => {
    const { totalVehicles, congestionScore, avgSpeed, activeRoutes, congestionHistory, vehicles, isLoading } = useApp();
    const { selectedCity, isLoadingCity } = useCity();
    const [alerts, setAlerts] = useState([]);
    const [showAISuggestions, setShowAISuggestions] = useState(false);

    // Generate alerts based on traffic conditions
    useEffect(() => {
        if (!selectedCity) return;

        const generateAlerts = () => {
            const newAlerts = [];
            const timestamp = new Date().toISOString();

            // High congestion alert
            if (congestionScore > 70) {
                newAlerts.push({
                    id: `alert-congestion-${Date.now()}`,
                    type: 'congestion',
                    severity: 'high',
                    location: `${selectedCity.name}, ${selectedCity.state}`,
                    message: `Heavy congestion detected - ${congestionScore}% congestion level`,
                    timestamp
                });

                // Also emit notification
                emitNotification({
                    type: 'warning',
                    title: 'High Congestion Alert',
                    message: `${congestionScore}% congestion in ${selectedCity.name}`,
                    persistent: false
                });
            }

            // Speed-based alerts
            const slowVehicles = vehicles.filter(v => v.speed < 20).length;
            if (slowVehicles > vehicles.length * 0.3 && vehicles.length > 0) {
                newAlerts.push({
                    id: `alert-slowdown-${Date.now()}`,
                    type: 'congestion',
                    severity: 'medium',
                    location: `Multiple areas in ${selectedCity.name}`,
                    message: `${slowVehicles} vehicles moving slowly - expect delays`,
                    timestamp
                });
            }

            setAlerts(newAlerts);
        };

        generateAlerts();
        const interval = setInterval(generateAlerts, 30000); // Update every 30 seconds

        return () => clearInterval(interval);
    }, [congestionScore, vehicles, selectedCity]);

    const handleDismissAlert = (alertId) => {
        setAlerts(alerts.filter(a => a.id !== alertId));
    };

    // Show loading state when switching cities
    if (isLoadingCity) {
        return <LoadingSpinner message={`Loading ${selectedCity?.name || 'city'}...`} fullScreen />;
    }

    // Show loading state when fetching data
    if (isLoading && !selectedCity) {
        return <LoadingSpinner message="Fetching live traffic..." fullScreen />;
    }

    return (
        <PageContainer
            title="Dashboard"
            subtitle="Real-time traffic monitoring and analytics"
        >
            {/* Smart Alerts Bar */}
            {alerts.length > 0 && (
                <SmartAlerts alerts={alerts} onDismiss={handleDismissAlert} />
            )}

            {/* Stats Grid */}
            <div className="stats-grid">
                <StatsCard
                    icon="🚗"
                    title="Active Vehicles"
                    value={totalVehicles}
                    gradient="primary"
                    className="card-animate-delay-1"
                />
                <StatsCard
                    icon="🚦"
                    title="Congestion Score"
                    value={`${congestionScore}%`}
                    gradient="warning"
                    className="card-animate-delay-2"
                />
                <StatsCard
                    icon="⚡"
                    title="Avg Speed"
                    value={`${avgSpeed} km/h`}
                    gradient="success"
                    className="card-animate-delay-3"
                />
                <StatsCard
                    icon="🛣️"
                    title="Active Routes"
                    value={activeRoutes}
                    gradient="info"
                    className="card-animate-delay-4"
                />
            </div>

            {/* Main Content Grid */}
            <div className="dashboard-grid">
                {/* Map Section */}
                <div className="dashboard-map glass">
                    <h3 className="section-title">Live Traffic Map</h3>
                    <LiveMap vehicles={vehicles} />
                </div>

                {/* Charts Section */}
                <div className="dashboard-charts">
                    <div className="glass">
                        <CongestionChart congestionHistory={congestionHistory} />
                    </div>
                    <div className="glass">
                        <VehicleList vehicles={vehicles} />
                    </div>
                </div>
            </div>

            {/* AI Suggestions - Collapsible at Bottom */}
            <div className="ai-suggestions-bottom">
                <button
                    className="ai-toggle-btn"
                    onClick={() => setShowAISuggestions(!showAISuggestions)}
                >
                    <span className="ai-badge-icon">🤖</span>
                    <span>AI Insights</span>
                    <span className={`chevron ${showAISuggestions ? 'open' : ''}`}>▼</span>
                </button>

                {showAISuggestions && (
                    <div className="ai-suggestions-content">
                        <AISuggestions
                            congestionScore={congestionScore}
                            currentTime={new Date()}
                            city={selectedCity}
                        />
                    </div>
                )}
            </div>
        </PageContainer>
    );
};

export default DashboardPage;
