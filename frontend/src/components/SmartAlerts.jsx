import { useState, useEffect } from 'react';
import { X, AlertTriangle, Construction, Cloud, Flame, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import './SmartAlerts.css';

const ALERT_ICONS = {
    congestion: AlertTriangle,
    closure: Construction,
    weather: Cloud,
    accident: Flame,
    info: Info
};

const ALERT_COLORS = {
    high: '#ef4444',
    medium: '#f59e0b',
    low: '#3b82f6'
};

const SmartAlerts = ({ alerts = [], onDismiss }) => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isPaused, setIsPaused] = useState(false);

    // Auto-rotate alerts every 5 seconds
    useEffect(() => {
        if (alerts.length === 0 || isPaused) return;

        const interval = setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % alerts.length);
        }, 5000);

        return () => clearInterval(interval);
    }, [alerts.length, isPaused]);

    if (alerts.length === 0) return null;

    const currentAlert = alerts[currentIndex];
    const Icon = ALERT_ICONS[currentAlert.type] || Info;
    const color = ALERT_COLORS[currentAlert.severity] || ALERT_COLORS.low;

    return (
        <div
            className="smart-alerts-container"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
        >
            <AnimatePresence mode="wait">
                <motion.div
                    key={currentAlert.id}
                    className="smart-alert"
                    style={{ borderLeftColor: color }}
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 20 }}
                    transition={{ duration: 0.3 }}
                >
                    <div className="alert-icon" style={{ color }}>
                        <Icon size={20} />
                    </div>

                    <div className="alert-content">
                        <div className="alert-location">{currentAlert.location}</div>
                        <div className="alert-message">{currentAlert.message}</div>
                    </div>

                    <div className="alert-meta">
                        <span className="alert-time">
                            {new Date(currentAlert.timestamp).toLocaleTimeString('en-US', {
                                hour: '2-digit',
                                minute: '2-digit'
                            })}
                        </span>
                        {alerts.length > 1 && (
                            <span className="alert-count">
                                {currentIndex + 1} / {alerts.length}
                            </span>
                        )}
                    </div>

                    {onDismiss && (
                        <button
                            className="alert-dismiss"
                            onClick={() => onDismiss(currentAlert.id)}
                            title="Dismiss"
                        >
                            <X size={16} />
                        </button>
                    )}
                </motion.div>
            </AnimatePresence>

            {alerts.length > 1 && (
                <div className="alert-dots">
                    {alerts.map((_, index) => (
                        <button
                            key={index}
                            className={`alert-dot ${index === currentIndex ? 'active' : ''}`}
                            onClick={() => setCurrentIndex(index)}
                            style={{
                                backgroundColor: index === currentIndex ? color : 'var(--text-muted)'
                            }}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

export default SmartAlerts;
