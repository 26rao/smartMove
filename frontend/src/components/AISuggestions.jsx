import { useState } from 'react';
import { Clock, Shield, Zap, AlertTriangle, ChevronRight, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import './AISuggestions.css';

const AISuggestions = ({ congestionScore, currentTime, city }) => {
    const [isExpanded, setIsExpanded] = useState(true);

    // Calculate best departure time
    const getBestDepartureTime = () => {
        const hour = new Date().getHours();
        if (hour >= 7 && hour <= 10) return '11:00 AM (After morning rush)';
        if (hour >= 17 && hour <= 20) return '9:00 PM (After evening rush)';
        return 'Now (Low traffic)';
    };

    // Determine safest route
    const getSafestRoute = () => {
        if (congestionScore < 30) return 'Main Highway (Clear conditions)';
        if (congestionScore < 60) return 'Ring Road (Moderate traffic)';
        return 'Service Road (Avoid congestion)';
    };

    // Get fastest corridor
    const getFastestCorridor = () => {
        const hour = new Date().getHours();
        if (hour >= 6 && hour <= 9) return 'Outer Ring Road';
        if (hour >= 17 && hour <= 20) return 'Metro Route';
        return 'Express Highway';
    };

    // Areas to avoid
    const getAreasToAvoid = () => {
        if (congestionScore > 70) {
            return ['City Center', 'Main Junction', 'Market Area'];
        }
        if (congestionScore > 50) {
            return ['Downtown', 'Business District'];
        }
        return [];
    };

    const suggestions = [
        {
            icon: Clock,
            title: 'Best Departure Time',
            value: getBestDepartureTime(),
            color: '#3b82f6'
        },
        {
            icon: Shield,
            title: 'Safest Route',
            value: getSafestRoute(),
            color: '#10b981'
        },
        {
            icon: Zap,
            title: 'Fastest Corridor',
            value: getFastestCorridor(),
            color: '#f59e0b'
        }
    ];

    const areasToAvoid = getAreasToAvoid();

    return (
        <div className={`ai-suggestions ${isExpanded ? 'expanded' : 'collapsed'}`}>
            <div className="ai-suggestions-header">
                <div className="header-content">
                    <div className="ai-badge">
                        <span className="ai-badge-icon">🤖</span>
                        <span className="ai-badge-text">AI Insights</span>
                    </div>
                    <button
                        className="toggle-btn"
                        onClick={() => setIsExpanded(!isExpanded)}
                        title={isExpanded ? 'Collapse' : 'Expand'}
                    >
                        {isExpanded ? <X size={18} /> : <ChevronRight size={18} />}
                    </button>
                </div>
            </div>

            <AnimatePresence>
                {isExpanded && (
                    <motion.div
                        className="ai-suggestions-content"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                    >
                        <div className="suggestions-list">
                            {suggestions.map((suggestion, index) => (
                                <motion.div
                                    key={suggestion.title}
                                    className="suggestion-item"
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: index * 0.1 }}
                                >
                                    <div
                                        className="suggestion-icon"
                                        style={{ backgroundColor: `${suggestion.color}20`, color: suggestion.color }}
                                    >
                                        <suggestion.icon size={20} />
                                    </div>
                                    <div className="suggestion-content">
                                        <div className="suggestion-title">{suggestion.title}</div>
                                        <div className="suggestion-value">{suggestion.value}</div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>

                        {areasToAvoid.length > 0 && (
                            <div className="avoid-section">
                                <div className="avoid-header">
                                    <AlertTriangle size={16} />
                                    <span>Areas to Avoid</span>
                                </div>
                                <div className="avoid-list">
                                    {areasToAvoid.map((area, index) => (
                                        <div key={index} className="avoid-item">
                                            {area}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="ai-footer">
                            <span className="ai-footer-text">
                                Updated {new Date().toLocaleTimeString('en-US', {
                                    hour: '2-digit',
                                    minute: '2-digit'
                                })}
                            </span>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default AISuggestions;
