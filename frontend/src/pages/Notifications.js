import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNotifications } from '../pages/NotificationContext';
import styles from '../css/Notifications.module.css';
import { Trash2 } from 'lucide-react';

function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const { setNotificationCount } = useNotifications();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const headers = { Authorization: `Token ${token}` };

    const markNotificationsRead = async () => {
      try {
        await axios.post('https://maria/api/mark_notifications_read', {}, { headers });
        setNotificationCount(0);
      } catch (error) {
        console.error('Error marking notifications as read:', error);
      }
    };

    const fetchNotifications = async () => {
      try {
        await markNotificationsRead();
        const { data } = await axios.get('https://maria/api/notifications', { headers });
        setNotifications(data);
      } catch (error) {
        console.error('Failed to fetch notifications:', error);
      }
    };

    fetchNotifications();
  }, [setNotificationCount]);

  const deleteNotification = async (id) => {
    const token = localStorage.getItem('token');
    const headers = { Authorization: `Token ${token}` };

    try {
      await axios.delete(`https://maria/api/notifications/${id}/delete`, { headers });
      setNotifications(prev => prev.filter(n => n.id !== id));
    } catch (error) {
      console.error('Eroare la ștergerea notificării:', error);
    }
  };

  const getIcon = (message) => {
    if (message.includes('finalizat')) return '🎯';
    if (message.includes('depășit bugetul')) return '⚠️';
    return '🔔';
  };

  const getBorderColor = (message) => {
    if (message.includes('finalizat')) return '#22c55e';
    if (message.includes('depășit bugetul')) return '#f59e0b';
    return '#7c4dff';
  };

  const timeAgo = (createdAt) => {
    const time = new Date(createdAt);
    const now = new Date();

    const isToday = time.toDateString() === now.toDateString();
    const yesterday = new Date();
    yesterday.setDate(now.getDate() - 1);
    const isYesterday = time.toDateString() === yesterday.toDateString();
    const diff = Math.floor((now - time) / 1000);

    if (diff < 60) return 'acum câteva secunde';
    if (diff < 3600) return `${Math.floor(diff / 60)} min în urmă`;
    if (diff < 86400 && isToday) return `${Math.floor(diff / 3600)} ore în urmă`;
    if (isYesterday) return 'Ieri';

    return time.toLocaleDateString('ro-RO', { day: 'numeric', month: 'long' });
  };

  return (
    <div className={styles.notificationsPage}>
      <div className={styles.notificationsWrapper}>
        <div className={styles.notificationsContainer}>
          <h1>Notificări</h1>

          {notifications.length > 0 ? (
            notifications.map((notification) => (
              <div
                key={notification.id}
                className={styles.notificationCard}
                style={{ borderLeft: `5px solid ${getBorderColor(notification.message)}` }}
              >
                <span className={styles.notificationIcon}>{getIcon(notification.message)}</span>
                <div className={styles.notificationContent}>
                  <div className={styles.notificationText}>
                    {notification.message}
                    {!notification.is_read && (
                      <span className={styles.newBadge}>Nou</span>
                    )}
                  </div>
                  <div className={styles.notificationDate}>
                    {timeAgo(notification.created_at)}
                  </div>
                </div>
                <button
                  className={styles.deleteBtn}
                  onClick={() => deleteNotification(notification.id)}
                  title="Șterge notificarea"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))
          ) : (
            <div className={styles.emptyState}>Nu există notificări.</div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Notifications;