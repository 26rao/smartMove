import './StatsCard.css';

const StatsCard = ({ icon, title, value, gradient = 'primary', className = '' }) => {
    return (
        <div className={`stats-card card-glass ${className}`}>
            <div className="stats-header">
                <div className={`stats-icon gradient-${gradient}`}>
                    <span className="icon-emoji">{icon}</span>
                </div>
            </div>
            <div className="stats-content">
                <div className="stats-title">{title}</div>
                <div className="stats-value count-up">{value}</div>
            </div>
            <div className={`stats-accent gradient-${gradient}`} />
        </div>
    );
};

export default StatsCard;
