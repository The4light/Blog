// src/hooks/useNotifications.js
import { useState, useEffect } from 'react';
import API from '../api/axios';

export default function useNotifications() {
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchUnreadCount = async () => {
    try {
      const res = await API.get('/notifications');
      const count = res.data.filter(n => !n.read).length;
      setUnreadCount(count);
    } catch (err) {
      console.error('Failed to fetch unread count', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUnreadCount();
    const interval = setInterval(fetchUnreadCount, 30000); // refresh every 30s
    return () => clearInterval(interval);
  }, []);

  return { unreadCount, loading, refetch: fetchUnreadCount };
}