import { useState } from 'react';
import { Clock, ChevronLeft, ChevronRight } from 'lucide-react';
import toast from '../utils/toast';
import './TimeSlider.css';

const TimeSlider = ({ onTimeChange }) => {
    const [timeOffset, setTimeOffset] = useState(0);
    const [isLoading, setIsLoading] = useState(false);

    const timeOptions = [
        { value: -30, label: '-30 min', icon: '⏪' },
        { value: -15, label: '-15 min', icon: '⏮️' },
        { value: 0, label: 'Real-time', icon: '▶️' },
        { value: 15, label: '+15 min', icon: '⏭️' },
        { value: 30, label: '+30 min', icon: '⏩' }
    ];

    const handleChange = async (offset) => {
        setIsLoading(true);
        setTimeOffset(offset);

        try {
            // Notify parent component
            if (onTimeChange) {
                await onTimeChange(offset);
            }

            // Show appropriate message
            if (offset === 0) {
                toast.info('Switched to real-time view');
            } else if (offset < 0) {
                toast.info(`Viewing traffic ${Math.abs(offset)} minutes ago`);
            } else {
                toast.info(`Viewing predicted traffic ${offset} minutes ahead`);
            }

        } catch (error) {
            toast.error('Failed to change time view');
        } finally {
            setIsLoading(false);
        }
    };

    const moveTime = (direction) => {
        const currentIndex = timeOptions.findIndex(opt => opt.value === timeOffset);
        const newIndex = currentIndex + direction;

        if (newIndex >= 0 && newIndex < timeOptions.length) {
            handleChange(timeOptions[newIndex].value);
        }
    };

    return (
        <div className="time-slider">
            <div className="time-slider-header">
                <Clock size={16} />
                <span className="time-label">Time View</span>
            </div>

            <div className="time-controls">
                <button
                    className="time-nav-btn"
                    onClick={() => moveTime(-1)}
                    disabled={timeOffset === -30 || isLoading}
                    title="Earlier"
                >
                    <ChevronLeft size={16} />
                </button>

                <div className="time-options">
                    {timeOptions.map(option => (
                        <button
                            key={option.value}
                            className={`time-option ${timeOffset === option.value ? 'active' : ''}`}
                            onClick={() => handleChange(option.value)}
                            disabled={isLoading}
                        >
                            <span className="time-icon">{option.icon}</span>
                            <span className="time-text">{option.label}</span>
                        </button>
                    ))}
                </div>

                <button
                    className="time-nav-btn"
                    onClick={() => moveTime(1)}
                    disabled={timeOffset === 30 || isLoading}
                    title="Later"
                >
                    <ChevronRight size={16} />
                </button>
            </div>

            {timeOffset !== 0 && (
                <div className="time-indicator">
                    {timeOffset < 0 ? '📊 Historical Data' : '🔮 AI Prediction'}
                </div>
            )}
        </div>
    );
};

export default TimeSlider;
