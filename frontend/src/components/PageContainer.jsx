import { motion } from 'framer-motion';
import './PageContainer.css';

const PageContainer = ({
    title,
    subtitle,
    children,
    className = '',
    actions = null
}) => {
    return (
        <motion.div
            className={`page-container ${className}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
        >
            {(title || subtitle || actions) && (
                <div className="page-header">
                    <div className="page-header-content">
                        {title && <h1 className="page-title">{title}</h1>}
                        {subtitle && <p className="page-subtitle">{subtitle}</p>}
                    </div>
                    {actions && <div className="page-actions">{actions}</div>}
                </div>
            )}
            <div className="page-content">
                {children}
            </div>
        </motion.div>
    );
};

export default PageContainer;
