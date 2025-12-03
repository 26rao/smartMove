import { useState, useRef, useEffect } from 'react';
import { User, LogOut, Settings, MapPin, ChevronDown } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useCity } from '../../context/CityContext';
import './AdminMenu.css';

const AdminMenu = () => {
    const [isOpen, setIsOpen] = useState(false);
    const menuRef = useRef(null);
    const navigate = useNavigate();
    const { selectedCity, clearCity } = useCity();

    // Close menu when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleChangeCity = () => {
        clearCity();
        navigate('/select-city');
        setIsOpen(false);
    };

    const handleSettings = () => {
        navigate('/settings');
        setIsOpen(false);
    };

    return (
        <div className="admin-menu" ref={menuRef}>
            <button
                className="admin-menu-trigger"
                onClick={() => setIsOpen(!isOpen)}
            >
                <div className="user-avatar">
                    <User size={16} />
                </div>
                <span className="user-name">Admin</span>
                <ChevronDown size={16} className={`chevron ${isOpen ? 'open' : ''}`} />
            </button>

            {isOpen && (
                <div className="admin-menu-dropdown">
                    <div className="admin-menu-header">
                        <div className="user-avatar large">
                            <User size={24} />
                        </div>
                        <div className="user-info">
                            <div className="user-name-large">Admin</div>
                            <div className="user-email">admin@smartmove.com</div>
                        </div>
                    </div>

                    <div className="admin-menu-divider" />

                    {selectedCity && (
                        <>
                            <div className="admin-menu-item current-city">
                                <MapPin size={16} />
                                <div className="menu-item-content">
                                    <div className="menu-item-label">Current City</div>
                                    <div className="menu-item-value">
                                        {selectedCity.name}, {selectedCity.state}
                                    </div>
                                </div>
                            </div>
                            <div className="admin-menu-divider" />
                        </>
                    )}

                    <button className="admin-menu-item" onClick={handleChangeCity}>
                        <MapPin size={16} />
                        <span>Change City</span>
                    </button>

                    <button className="admin-menu-item" onClick={handleSettings}>
                        <Settings size={16} />
                        <span>Settings</span>
                    </button>

                    <div className="admin-menu-divider" />

                    <button className="admin-menu-item danger">
                        <LogOut size={16} />
                        <span>Logout</span>
                    </button>
                </div>
            )}
        </div>
    );
};

export default AdminMenu;
