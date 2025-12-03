import { MapPin } from 'lucide-react';
import { useCity } from '../../context/CityContext';
import './CityBadge.css';

const CityBadge = ({ showIcon = true, className = '' }) => {
    const { selectedCity } = useCity();

    if (!selectedCity) return null;

    return (
        <div className={`city-badge ${className}`}>
            {showIcon && <MapPin size={16} className="city-badge-icon" />}
            <span className="city-badge-name">{selectedCity.name}</span>
            <span className="city-badge-state">{selectedCity.state}</span>
        </div>
    );
};

export default CityBadge;
