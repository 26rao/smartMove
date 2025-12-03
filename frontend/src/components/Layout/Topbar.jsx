import { Sun, Moon, Search } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useCity } from '../../context/CityContext';
import AdminMenu from './AdminMenu';
import NotificationCenter from '../NotificationCenter';
import './Topbar.css';

const Topbar = ({ isConnected, vehicleCount, congestionScore }) => {
    const { theme, toggleTheme, isDark } = useTheme();
    const { selectedCity } = useCity();

    const getCongestionLevel = (score) => {
        if (score < 30) return { level: 'Low', color: 'success' };
        if (score < 70) return { level: 'Medium', color: 'warning' };
        return { level: 'High', color: 'danger' };
    };

    const congestionInfo = getCongestionLevel(congestionScore);

    return (
        <header className="topbar">
            <div className="topbar-left">
                <div className="page-title">
                    <h1>
                        SmartMove
                        {selectedCity && (
                            <>
                                <span className="title-separator">—</span>
                                <span className="city-name">{selectedCity.name}</span>
                            </>
                        )}
                    </h1>
                    <p className="page-subtitle">Real-time traffic intelligence</p>
                </div>
            </div>

            <div className="topbar-right">
                {/* Connection Status */}
                <div className={`status-badge badge-${isConnected ? 'success' : 'danger'}`}>
                    <span className="status-dot pulse" />
                    {isConnected ? 'Live' : 'Offline'}
                </div>

                {/* Quick Stats */}
                <div className="quick-stats">
                    <div className="stat-item">
                        <span className="stat-label">Vehicles</span>
                        <span className="stat-value">{vehicleCount}</span>
                    </div>
                    <div className="stat-divider" />
                    <div className="stat-item">
                        <span className="stat-label">Congestion</span>
                        <span className={`stat-value badge-${congestionInfo.color}`}>
                            {congestionInfo.level}
                        </span>
                    </div>
                </div>

                {/* Search */}
                <button className="icon-btn" title="Search">
                    <Search size={18} />
                </button>

                {/* Notification Center */}
                <NotificationCenter />

                {/* Theme Toggle */}
                <button
                    className="icon-btn theme-toggle"
                    onClick={toggleTheme}
                    title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
                >
                    {isDark ? <Sun size={18} /> : <Moon size={18} />}
                </button>

                {/* Admin Menu */}
                <AdminMenu />
            </div>
        </header>
    );
};

export default Topbar;
