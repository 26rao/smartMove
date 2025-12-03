import { Navigation, MapPin } from 'lucide-react';
import { formatDistance, formatETA } from '../../utils/routing';
import './DirectionsPanel.css';

const DirectionsPanel = ({ route, currentStep = 0 }) => {
    if (!route || !route.steps) {
        return (
            <div className="directions-panel">
                <p className="no-directions">Select a route to see directions</p>
            </div>
        );
    }

    return (
        <div className="directions-panel">
            <div className="directions-header">
                <h3>Step-by-Step Directions</h3>
                <div className="route-summary">
                    <span>{formatDistance(route.distance_m)}</span>
                    <span>•</span>
                    <span>{formatETA(route.duration_s)}</span>
                </div>
            </div>

            <div className="directions-list">
                {route.steps.map((step, index) => (
                    <div
                        key={index}
                        className={`direction-step ${index === currentStep ? 'active' : ''} ${index < currentStep ? 'completed' : ''}`}
                    >
                        <div className="step-icon">
                            {index === 0 ? (
                                <MapPin size={18} />
                            ) : (
                                <Navigation size={18} />
                            )}
                        </div>
                        <div className="step-content">
                            <div className="step-instruction">{step.instruction}</div>
                            <div className="step-meta">
                                {formatDistance(step.distance_m)} • {formatETA(step.duration_s)}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default DirectionsPanel;
