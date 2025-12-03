import { useState } from 'react';
import { Play, Pause } from 'lucide-react';
import toast from '../utils/toast';
import apiClient from '../utils/apiClient';
import './DemoModeToggle.css';

const DemoModeToggle = () => {
    const [demoMode, setDemoMode] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const toggleDemoMode = async () => {
        setIsLoading(true);
        const newMode = !demoMode;

        try {
            // Notify backend
            await apiClient.post('/api/simulator/demo-mode', {
                enabled: newMode,
                speedMultiplier: newMode ? 2 : 1,
                vehicleDensity: newMode ? 'high' : 'medium',
                updateInterval: newMode ? 250 : 500
            });

            setDemoMode(newMode);
            toast.success(`Demo mode ${newMode ? 'enabled' : 'disabled'}`);

            // Emit event for other components
            window.dispatchEvent(new CustomEvent('demo:mode:changed', {
                detail: { enabled: newMode }
            }));

        } catch (error) {
            toast.error('Failed to toggle demo mode');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="demo-mode-toggle">
            <button
                className={`demo-toggle-btn ${demoMode ? 'active' : ''}`}
                onClick={toggleDemoMode}
                disabled={isLoading}
                title={demoMode ? 'Disable Demo Mode' : 'Enable Demo Mode'}
            >
                {demoMode ? <Pause size={16} /> : <Play size={16} />}
                <span>{demoMode ? 'Demo Mode ON' : 'Demo Mode'}</span>
            </button>

            {demoMode && (
                <div className="demo-indicator">
                    <span className="demo-badge">🎬 DEMO</span>
                    <span className="demo-info">2x Speed • High Density</span>
                </div>
            )}
        </div>
    );
};

export default DemoModeToggle;
