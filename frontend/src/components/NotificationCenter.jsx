import { useState, useEffect } from 'react';
import { Bell, X, Check, AlertCircle, Info, CheckCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import './NotificationCenter.css';

const NOTIFICATION_TYPES = {
    success: { icon: CheckCircle, color: '#10b981' },
    error: { icon: AlertCircle, color: '#ef4444' },
    warning: { icon: AlertCircle, color: '#f59e0b' },
    info: { icon: Info, color: '#3b82f6' }
};

const NotificationCenter = () => {
    const [notifications, setNotifications] = useState([]);
    const [isOpen, setIsOpen] = useState(false);

    // Load notifications from localStorage on mount
    useEffect(() => {
        const stored = localStorage.getItem('smartmove_notifications');
        if (stored) {
            try {
                setNotifications(JSON.parse(stored));
            } catch (e) {
                console.error('Failed to load notifications:', e);
            }
        }
    }, []);

    // Save to localStorage whenever notifications change
    useEffect(() => {
        localStorage.setItem('smartmove_notifications', JSON.stringify(notifications));
    }, [notifications]);

    // Listen for new notifications from Socket.IO or other sources
    useEffect(() => {
        const handleNotification = (event) => {
            const notification = event.detail;
            addNotification(notification);
        };

        window.addEventListener('smartmove:notification', handleNotification);
        return () => window.removeEventListener('smartmove:notification', handleNotification);
    }, []);

    const addNotification = (notification) => {
        const newNotification = {
            id: Date.now().toString(),
            timestamp: new Date().toISOString(),
            read: false,
            ...notification
        };

        setNotifications(prev => [newNotification, ...prev].slice(0, 50)); // Keep last 50

        // Auto-dismiss after 5 seconds if not persistent
        if (!notification.persistent) {
            setTimeout(() => {
                dismissNotification(newNotification.id);
            }, 5000);
        }
    };

    const dismissNotification = (id) => {
        setNotifications(prev => prev.filter(n => n.id !== id));
    };

    const markAsRead = (id) => {
        setNotifications(prev =>
            prev.map(n => n.id === id ? { ...n, read: true } : n)
        );
    };

    const markAllAsRead = () => {
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    };

    const clearAll = () => {
        setNotifications([]);
    };

    const unreadCount = notifications.filter(n => !n.read).length;

    return (
        <div className="notification-center">
            <button
                className="notification-trigger"
                onClick={() => setIsOpen(!isOpen)}
                title="Notifications"
            >
                <Bell size={18} />
                {unreadCount > 0 && (
                    <span className="notification-badge">{unreadCount}</span>
                )}
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        className="notification-dropdown"
                        initial={{ opacity: 0, y: -10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -10, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                    >
                        <div className="notification-header">
                            <h3>Notifications</h3>
                            <div className="notification-actions">
                                {unreadCount > 0 && (
                                    <button
                                        className="action-btn"
                                        onClick={markAllAsRead}
                                        title="Mark all as read"
                                    >
                                        <Check size={16} />
                                    </button>
                                )}
                                {notifications.length > 0 && (
                                    <button
                                        className="action-btn"
                                        onClick={clearAll}
                                        title="Clear all"
                                    >
                                        <X size={16} />
                                    </button>
                                )}
                            </div>
                        </div>

                        <div className="notification-list">
                            {notifications.length === 0 ? (
                                <div className="no-notifications">
                                    <Bell size={48} />
                                    <p>No notifications</p>
                                </div>
                            ) : (
                                <AnimatePresence mode="popLayout">
                                    {notifications.map(notification => {
                                        const typeConfig = NOTIFICATION_TYPES[notification.type] || NOTIFICATION_TYPES.info;
                                        const Icon = typeConfig.icon;

                                        return (
                                            <motion.div
                                                key={notification.id}
                                                className={`notification-item ${notification.read ? 'read' : 'unread'}`}
                                                initial={{ opacity: 0, height: 0 }}
                                                animate={{ opacity: 1, height: 'auto' }}
                                                exit={{ opacity: 0, height: 0 }}
                                                transition={{ duration: 0.2 }}
                                                onClick={() => markAsRead(notification.id)}
                                            >
                                                <div
                                                    className="notification-icon"
                                                    style={{ color: typeConfig.color }}
                                                >
                                                    <Icon size={20} />
                                                </div>

                                                <div className="notification-content">
                                                    {notification.title && (
                                                        <div className="notification-title">
                                                            {notification.title}
                                                        </div>
                                                    )}
                                                    <div className="notification-message">
                                                        {notification.message}
                                                    </div>
                                                    <div className="notification-time">
                                                        {formatTime(notification.timestamp)}
                                                    </div>
                                                </div>

                                                <button
                                                    className="notification-dismiss"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        dismissNotification(notification.id);
                                                    }}
                                                >
                                                    <X size={14} />
                                                </button>
                                            </motion.div>
                                        );
                                    })}
                                </AnimatePresence>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

function formatTime(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)}h ago`;
    return date.toLocaleDateString();
}

// Helper function to emit notifications
export function emitNotification(notification) {
    window.dispatchEvent(new CustomEvent('smartmove:notification', {
        detail: notification
    }));
}

export default NotificationCenter;
