import { useTheme } from '../context/ThemeContext';
import PageContainer from '../components/PageContainer';
import { Moon, Sun, Bell, Map, RefreshCw } from 'lucide-react';
import './SettingsPage.css';

const SettingsPage = () => {
    const { theme, toggleTheme } = useTheme();

    return (
        <PageContainer
            title="Settings"
            subtitle="Customize your SmartMove experience"
        >
            <div className="settings-container">
                {/* Appearance Settings */}
                <div className="settings-section glass">
                    <h3 className="settings-title">
                        {theme === 'dark' ? <Moon size={20} /> : <Sun size={20} />}
                        Appearance
                    </h3>

                    <div className="setting-item">
                        <div className="setting-info">
                            <label className="setting-label">Theme Mode</label>
                            <p className="setting-description">
                                Choose between light and dark mode
                            </p>
                        </div>
                        <button
                            onClick={toggleTheme}
                            className="theme-toggle-btn"
                        >
                            {theme === 'dark' ? (
                                <>
                                    <Sun size={18} />
                                    <span>Light Mode</span>
                                </>
                            ) : (
                                <>
                                    <Moon size={18} />
                                    <span>Dark Mode</span>
                                </>
                            )}
                        </button>
                    </div>
                </div>

                {/* Map Settings */}
                <div className="settings-section glass">
                    <h3 className="settings-title">
                        <Map size={20} />
                        Map Preferences
                    </h3>

                    <div className="setting-item">
                        <div className="setting-info">
                            <label className="setting-label">Default Map Style</label>
                            <p className="setting-description">
                                Choose your preferred map style
                            </p>
                        </div>
                        <select className="setting-select">
                            <option value="default">Default</option>
                            <option value="satellite">Satellite</option>
                            <option value="terrain">Terrain</option>
                        </select>
                    </div>

                    <div className="setting-item">
                        <div className="setting-info">
                            <label className="setting-label">Show Heatmap by Default</label>
                            <p className="setting-description">
                                Display traffic heatmap when opening map
                            </p>
                        </div>
                        <label className="toggle-switch">
                            <input type="checkbox" />
                            <span className="toggle-slider"></span>
                        </label>
                    </div>
                </div>

                {/* Notification Settings */}
                <div className="settings-section glass">
                    <h3 className="settings-title">
                        <Bell size={20} />
                        Notifications
                    </h3>

                    <div className="setting-item">
                        <div className="setting-info">
                            <label className="setting-label">Congestion Alerts</label>
                            <p className="setting-description">
                                Get notified when congestion exceeds threshold
                            </p>
                        </div>
                        <label className="toggle-switch">
                            <input type="checkbox" defaultChecked />
                            <span className="toggle-slider"></span>
                        </label>
                    </div>

                    <div className="setting-item">
                        <div className="setting-info">
                            <label className="setting-label">New Vehicle Alerts</label>
                            <p className="setting-description">
                                Get notified when new vehicles enter the system
                            </p>
                        </div>
                        <label className="toggle-switch">
                            <input type="checkbox" />
                            <span className="toggle-slider"></span>
                        </label>
                    </div>
                </div>

                {/* Data Settings */}
                <div className="settings-section glass">
                    <h3 className="settings-title">
                        <RefreshCw size={20} />
                        Data & Performance
                    </h3>

                    <div className="setting-item">
                        <div className="setting-info">
                            <label className="setting-label">Refresh Interval</label>
                            <p className="setting-description">
                                How often to update traffic data
                            </p>
                        </div>
                        <select className="setting-select">
                            <option value="1">1 second</option>
                            <option value="2" selected>2 seconds</option>
                            <option value="5">5 seconds</option>
                            <option value="10">10 seconds</option>
                        </select>
                    </div>

                    <div className="setting-item">
                        <div className="setting-info">
                            <label className="setting-label">Display Units</label>
                            <p className="setting-description">
                                Choose speed and distance units
                            </p>
                        </div>
                        <select className="setting-select">
                            <option value="metric">Metric (km/h)</option>
                            <option value="imperial">Imperial (mph)</option>
                        </select>
                    </div>
                </div>

                {/* About Section */}
                <div className="settings-section glass about-section">
                    <h3 className="settings-title">About SmartMove</h3>
                    <div className="about-content">
                        <p><strong>Version:</strong> 1.0.0</p>
                        <p><strong>Build:</strong> Production</p>
                        <p><strong>Last Updated:</strong> December 2025</p>
                        <p className="about-description">
                            SmartMove is an AI-powered Smart City Traffic Management System
                            that provides real-time traffic monitoring, congestion prediction,
                            and route optimization.
                        </p>
                    </div>
                </div>
            </div>
        </PageContainer>
    );
};

export default SettingsPage;
