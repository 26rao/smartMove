import { Clock, Navigation, TrendingUp } from 'lucide-react';
import { formatDistance, formatETA, getCongestionLabel, getRouteColor } from '../../utils/routing';
import './RouteCard.css';

const RouteCard = ({ route, index, isSelected, onSelect }) => {
    const color = getRouteColor(route.congestion_score);
    const congestionLabel = getCongestionLabel(route.congestion_score);

    return (
        <div
            className={`route-card ${isSelected ? 'selected' : ''}`}
            onClick={() => onSelect(route)}
            style={{ borderLeftColor: color }}
        >
            <div className="route-card-header">
                <div className="route-name">
                    <Navigation size={18} />
                    <span>Route {index + 1}</span>
                </div>
                <div
                    className="congestion-badge"
                    style={{ backgroundColor: color }}
                >
                    {congestionLabel}
                </div>
            </div>

            <div className="route-stats">
                <div className="stat">
                    <Clock size={16} />
                    <span>{formatETA(route.duration_s)}</span>
                </div>
                <div className="stat">
                    <Navigation size={16} />
                    <span>{formatDistance(route.distance_m)}</span>
                </div>
                <div className="stat">
                    <TrendingUp size={16} />
                    <span>{route.congestion_score}% congestion</span>
                </div>
            </div>

            {route.source === 'osrm' && (
                <div className="route-note">
                    ⚠️ No traffic data available
                </div>
            )}
        </div>
    );
};

export default RouteCard;
