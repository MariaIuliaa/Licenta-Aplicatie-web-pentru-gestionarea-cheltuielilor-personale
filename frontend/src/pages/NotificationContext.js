import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const NotificationContext = createContext();

export function useNotifications() {
    return useContext(NotificationContext);
}
export function NotificationProvider({ children }) {
    const [notificationCount, setNotificationCount] = useState(0);
    const token = localStorage.getItem('token');
    useEffect(() => {
        const fetchNotifications = async () => {
            const token = localStorage.getItem('token');

            if (!token || token === 'undefined') {
                return;
            }

            try {
                const response = await axios.get('https://maria/api/unread_notifications', {
                    headers: {
                        Authorization: `Token ${token}`,
                    },
                });

                setNotificationCount(response.data.unread_count);
            } catch (error) {
                console.error('Eroare la preluarea notificărilor:', error.response?.data || error.message);
            }
        };

        fetchNotifications();
    }, []);




    return (
        <NotificationContext.Provider value={{ notificationCount, setNotificationCount }}>
            {children}
        </NotificationContext.Provider>
    );
}
