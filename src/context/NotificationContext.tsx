import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import type { Notification, UserRole } from '../types/database';
import { mockDb } from '../data/mockData';

interface NotificationContextType {
    notifications: Notification[];
    unreadCount: number;
    addNotification: (notif: Omit<Notification, 'id' | 'created_at'>) => void;
    markAsRead: () => void;
    loading: boolean;
}

const NotificationContext = createContext<NotificationContextType | null>(null);

export function NotificationProvider({ children, role }: { children: ReactNode; role?: UserRole }) {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [loading, setLoading] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);

    useEffect(() => {
        if (role) {
            setLoading(true);
            const data = mockDb.notifications.getByRole(role);
            setNotifications(data);
            setUnreadCount(data.length);
            setLoading(false);
        }
    }, [role]);

    const addNotification = (notif: Omit<Notification, 'id' | 'created_at'>) => {
        const newNotif: Notification = {
            ...notif,
            id: `n-${Date.now()}`,
            created_at: new Date().toISOString()
        };
        setNotifications(prev => [newNotif, ...prev]);
        setUnreadCount(prev => prev + 1);
    };

    const markAsRead = () => {
        setUnreadCount(0);
    };

    return (
        <NotificationContext.Provider value={{ notifications, unreadCount, addNotification, markAsRead, loading }}>
            {children}
        </NotificationContext.Provider>
    );
}

export function useNotifications() {
    const ctx = useContext(NotificationContext);
    if (!ctx) throw new Error('useNotifications must be used inside NotificationProvider');
    return ctx;
}
