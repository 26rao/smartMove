import { useApp } from '../context/AppContext';
import PageContainer from '../components/PageContainer';
import StatsCard from '../components/StatsCard';
import CongestionChart from '../components/CongestionChart';
import VehicleList from '../components/VehicleList';
import LiveMap from '../components/LiveMap';
import './DashboardPage.css';

const DashboardPage = () => {
    const { totalVehicles, congestionScore, avgSpeed, activeRoutes, congestionHistory, vehicles } = useApp();

    return (
        <PageContainer
            title="Dashboard"
            subtitle="Real-time traffic monitoring and analytics"
        >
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
        </PageContainer>
    );
};

export default DashboardPage;
