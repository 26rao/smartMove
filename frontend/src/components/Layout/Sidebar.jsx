import { Home, Map, BarChart3, Route, Settings, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import './Sidebar.css';

const Sidebar = () => {
    const [isCollapsed, setIsCollapsed] = useState(false);

    const menuItems = [
        { id: 'dashboard', path: '/', icon: Home, label: 'Dashboard' },
        { id: 'map', path: '/map', icon: Map, label: 'Live Map' },
        { id: 'analytics', path: '/analytics', icon: BarChart3, label: 'Analytics' },
        { id: 'routes', path: '/routes', icon: Route, label: 'Routes' },
        { id: 'settings', path: '/settings', icon: Settings, label: 'Settings' },
    ];

    return (
        <aside className={`sidebar ${isCollapsed ? 'collapsed' : ''}`}>
            {/* Logo Section */}
            <div className="sidebar-header">
                {!isCollapsed && (
                    <div className="logo">
                        <div className="logo-icon">🚀</div>
                        <div className="logo-text">
                            <h2 className="logo-title">SmartMove</h2>
                            <p className="logo-subtitle">Traffic AI</p>
                        </div>
                    </div>
                )}
                <button
                    className="collapse-btn"
                    onClick={() => setIsCollapsed(!isCollapsed)}
                    aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                >
                    {isCollapsed ? <Menu size={20} /> : <X size={20} />}
                </button>
            </div>

            {/* Navigation Menu */}
            <nav className="sidebar-nav">
                {menuItems.map((item) => {
                    const Icon = item.icon;

                    return (
                        <NavLink
                            key={item.id}
                            to={item.path}
                            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                            title={isCollapsed ? item.label : ''}
                        >
                            <Icon size={20} className="nav-icon" />
                            {!isCollapsed && <span className="nav-label">{item.label}</span>}
                        </NavLink>
                    );
                })}
            </nav>

            {/* Footer */}
            {!isCollapsed && (
                <div className="sidebar-footer">
                    <div className="footer-card glass">
                        <p className="footer-text">
                            <strong>Pro Tip:</strong> Use dark mode for better visibility at night
                        </p>
                    </div>
                </div>
            )}
        </aside>
    );
};

export default Sidebar;

