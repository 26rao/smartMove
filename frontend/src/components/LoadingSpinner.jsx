import { motion } from 'framer-motion';
import './LoadingSpinner.css';

const LoadingSpinner = ({
    message = 'Loading...',
    size = 'md',
    fullScreen = false
}) => {
    const sizeClasses = {
        sm: 'spinner-sm',
        md: 'spinner-md',
        lg: 'spinner-lg'
    };

    const content = (
        <div className={`loading-container ${fullScreen ? 'fullscreen' : ''}`}>
            <motion.div
                className={`spinner ${sizeClasses[size]}`}
                animate={{ rotate: 360 }}
                transition={{
                    duration: 1,
                    repeat: Infinity,
                    ease: 'linear'
                }}
            >
                <div className="spinner-ring"></div>
            </motion.div>
            {message && (
                <motion.p
                    className="loading-message"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                >
                    {message}
                </motion.p>
            )}
        </div>
    );

    return content;
};

export default LoadingSpinner;
