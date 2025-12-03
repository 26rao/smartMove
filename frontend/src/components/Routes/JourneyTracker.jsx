import { useState, useEffect, useRef } from 'react';
import { Play, Square, Navigation } from 'lucide-react';
import { io } from 'socket.io-client';
import { decodePolyline, formatETA } from '../../utils/routing';
import axios from 'axios';
import './JourneyTracker.css';

const JourneyTracker = ({ route, onMarkerUpdate, onJourneyEnd }) => {
    const [isActive, setIsActive] = useState(false);
    const [journeyId, setJourneyId] = useState(null);
    const [progress, setProgress] = useState(0);
    const [currentPosition, setCurrentPosition] = useState(null);
    const socketRef = useRef(null);
    const animationRef = useRef(null);

    useEffect(() => {
        // Connect to Socket.IO
        socketRef.current = io('http://localhost:5000');

        return () => {
            if (socketRef.current) {
                socketRef.current.disconnect();
            }
        };
    }, []);

    const startJourney = async () => {
        try {
            // Start journey on backend
            const response = await axios.post('http://localhost:5000/api/routes/start', {
                routeId: route.id,
                userId: 'user-123'
            });

            const { journeyId: newJourneyId } = response.data;
            setJourneyId(newJourneyId);
            setIsActive(true);

            // Join Socket.IO room
            socketRef.current.emit('journey:join', newJourneyId);

            // Start animation
            simulateJourney(newJourneyId);

        } catch (error) {
            console.error('Failed to start journey:', error);
        }
    };

    const simulateJourney = (jId) => {
        const coords = decodePolyline(route.polyline);
        let index = 0;
        const totalSteps = coords.length;
        const interval = 100; // Update every 100ms

        animationRef.current = setInterval(() => {
            if (index < totalSteps) {
                const coord = coords[index];
                const position = { lat: coord[0], lon: coord[1] };
                const currentProgress = (index / totalSteps) * 100;

                setCurrentPosition(position);
                setProgress(currentProgress);
                onMarkerUpdate(position);

                // Send update to backend
                axios.post('http://localhost:5000/api/routes/update', {
                    journeyId: jId,
                    position,
                    progress: currentProgress
                }).catch(err => console.error('Update error:', err));

                index++;
            } else {
                endJourney(jId);
            }
        }, interval);
    };

    const endJourney = async (jId = journeyId) => {
        if (animationRef.current) {
            clearInterval(animationRef.current);
        }

        try {
            await axios.post('http://localhost:5000/api/routes/end', {
                journeyId: jId
            });

            if (socketRef.current) {
                socketRef.current.emit('journey:leave', jId);
            }

            setIsActive(false);
            setJourneyId(null);
            setProgress(0);
            setCurrentPosition(null);
            onJourneyEnd();

        } catch (error) {
            console.error('Failed to end journey:', error);
        }
    };

    const remainingTime = route.adjusted_duration_s ?
        route.adjusted_duration_s * (1 - progress / 100) :
        route.duration_s * (1 - progress / 100);

    return (
        <div className="journey-tracker">
            <div className="tracker-header">
                <h3>Journey Control</h3>
                {isActive && (
                    <div className="journey-status">
                        <div className="status-dot"></div>
                        <span>Active</span>
                    </div>
                )}
            </div>

            {!isActive ? (
                <button className="start-journey-btn" onClick={startJourney}>
                    <Play size={20} />
                    Start Journey
                </button>
            ) : (
                <>
                    <div className="journey-progress">
                        <div className="progress-bar">
                            <div
                                className="progress-fill"
                                style={{ width: `${progress}%` }}
                            ></div>
                        </div>
                        <div className="progress-text">
                            {Math.round(progress)}% Complete
                        </div>
                    </div>

                    <div className="journey-stats">
                        <div className="stat">
                            <Navigation size={16} />
                            <span>ETA: {formatETA(remainingTime)}</span>
                        </div>
                    </div>

                    <button className="end-journey-btn" onClick={() => endJourney()}>
                        <Square size={20} />
                        End Journey
                    </button>
                </>
            )}
        </div>
    );
};

export default JourneyTracker;
