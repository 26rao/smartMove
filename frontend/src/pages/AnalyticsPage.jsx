import { useApp } from '../context/AppContext';
import PageContainer from '../components/PageContainer';
import { Line, Bar } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    Title,
    Tooltip,
    Legend,
    Filler
} from 'chart.js';
import './AnalyticsPage.css';

// Register ChartJS components
ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

const AnalyticsPage = () => {
    const { congestionHistory, vehicleHistory, vehicles } = useApp();

    // Prepare data for congestion trend chart
    const congestionData = {
        labels: congestionHistory.map((_, i) => `T-${congestionHistory.length - i}`),
        datasets: [
            {
                label: 'Congestion Score',
                data: congestionHistory,
                borderColor: '#f59e0b',
                backgroundColor: 'rgba(245, 158, 11, 0.1)',
                fill: true,
                tension: 0.4,
            },
        ],
    };

    // Prepare data for vehicle count trend
    const vehicleCountData = {
        labels: vehicleHistory.slice(-20).map((_, i) => `T-${20 - i}`),
        datasets: [
            {
                label: 'Active Vehicles',
                data: vehicleHistory.slice(-20).map(v => v.count),
                borderColor: '#667eea',
                backgroundColor: 'rgba(102, 126, 234, 0.1)',
                fill: true,
                tension: 0.4,
            },
        ],
    };

    // Speed distribution
    const speedRanges = { slow: 0, medium: 0, fast: 0 };
    vehicles.forEach(v => {
        const speed = v.speed || 0;
        if (speed < 30) speedRanges.slow++;
        else if (speed < 60) speedRanges.medium++;
        else speedRanges.fast++;
    });

    const speedDistributionData = {
        labels: ['Slow (<30 km/h)', 'Medium (30-60 km/h)', 'Fast (>60 km/h)'],
        datasets: [
            {
                label: 'Number of Vehicles',
                data: [speedRanges.slow, speedRanges.medium, speedRanges.fast],
                backgroundColor: ['#ef4444', '#f59e0b', '#10b981'],
            },
        ],
    };

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: true,
                labels: {
                    color: 'var(--text-primary)',
                },
            },
        },
        scales: {
            y: {
                ticks: { color: 'var(--text-secondary)' },
                grid: { color: 'var(--border-color)' },
            },
            x: {
                ticks: { color: 'var(--text-secondary)' },
                grid: { color: 'var(--border-color)' },
            },
        },
    };

    return (
        <PageContainer
            title="Analytics"
            subtitle="Historical traffic data and insights"
        >
            <div className="analytics-grid">
                {/* Congestion Trend */}
                <div className="chart-card glass">
                    <h3 className="chart-title">Congestion Trend</h3>
                    <div className="chart-container">
                        <Line data={congestionData} options={chartOptions} />
                    </div>
                </div>

                {/* Vehicle Count Trend */}
                <div className="chart-card glass">
                    <h3 className="chart-title">Vehicle Count Over Time</h3>
                    <div className="chart-container">
                        <Line data={vehicleCountData} options={chartOptions} />
                    </div>
                </div>

                {/* Speed Distribution */}
                <div className="chart-card glass">
                    <h3 className="chart-title">Speed Distribution</h3>
                    <div className="chart-container">
                        <Bar data={speedDistributionData} options={chartOptions} />
                    </div>
                </div>

                {/* Stats Summary */}
                <div className="stats-summary glass">
                    <h3 className="chart-title">Summary Statistics</h3>
                    <div className="stats-list">
                        <div className="stat-row">
                            <span className="stat-label">Total Data Points</span>
                            <span className="stat-value">{vehicleHistory.length}</span>
                        </div>
                        <div className="stat-row">
                            <span className="stat-label">Avg Congestion</span>
                            <span className="stat-value">
                                {congestionHistory.length > 0
                                    ? Math.round(congestionHistory.reduce((a, b) => a + b, 0) / congestionHistory.length)
                                    : 0}%
                            </span>
                        </div>
                        <div className="stat-row">
                            <span className="stat-label">Peak Congestion</span>
                            <span className="stat-value">{Math.max(...congestionHistory, 0)}%</span>
                        </div>
                        <div className="stat-row">
                            <span className="stat-label">Current Vehicles</span>
                            <span className="stat-value">{vehicles.length}</span>
                        </div>
                    </div>
                </div>
            </div>
        </PageContainer>
    );
};

export default AnalyticsPage;
