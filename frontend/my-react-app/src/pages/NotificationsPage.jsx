import React, { useEffect, useState } from 'react';
import { Bell, Star, Check, Trash2, Search } from 'lucide-react';
import API from '../api/axios';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter] = useState('all'); // 'all', 'unread', 'starred'
  const [searchTerm, setSearchTerm] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    const handleSidebarToggle = () => {
      setSidebarOpen(window.sidebarOpen);
    };  
    
    window.addEventListener('sidebarToggle', handleSidebarToggle);
    setSidebarOpen(window.sidebarOpen !== false);
    
    return () => window.removeEventListener('sidebarToggle', handleSidebarToggle);
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await API.get('/notifications');
      console.log('Notifications fetched:', res.data); // Debug log
      setNotifications(res.data);
    } catch (err) {
      console.error('Failed to load notifications', err);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const markAsRead = async (id) => {
    try {
      await API.patch(`/notifications/${id}/read`);
      fetchNotifications();
    } catch (err) {
      console.error('Failed to mark as read', err);
    }
  };

  const markAllAsRead = async () => {
    try {
      await API.patch('/notifications/read-all');
      fetchNotifications();
    } catch (err) {
      console.error('Failed to mark all as read', err);
    }
  };

  const clearReadNotifications = async () => {
    try {
      await API.delete('/notifications/clear');
      fetchNotifications();
    } catch (err) {
      console.error('Failed to clear notifications', err);
    }
  };

  const filteredNotifications = notifications.filter(notif => {
    const matchesFilter = 
      filter === 'all' ? true :
      filter === 'unread' ? !notif.read :
      false;
    
    const matchesSearch = notif.message?.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesFilter && matchesSearch;
  });

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className={`min-h-screen bg-gray-50 transition-all duration-300 ${sidebarOpen ? '' : 'pl-0'}`}>
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="px-8 py-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <Bell size={28} className="text-gray-900" />
              <h1 className="text-3xl font-bold text-gray-900">List Notification</h1>
            </div>
            <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <svg className="w-5 h-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
              </svg>
            </button>
          </div>

          {/* Stats and Search */}
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">
              {notifications.length} Notification{notifications.length !== 1 ? 's' : ''}
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Search by Name,Product"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent w-64"
              />
            </div>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="px-8 border-t border-gray-200">
          <div className="flex items-center gap-8">
            <button
              onClick={() => setFilter('all')}
              className={`py-4 px-2 border-b-2 font-medium transition-colors ${
                filter === 'all'
                  ? 'border-teal-500 text-teal-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <span className="inline-flex items-center gap-2">
                All
                <span className="px-2 py-0.5 bg-red-500 text-white text-xs font-semibold rounded-full">
                  {notifications.length}
                </span>
              </span>
            </button>
            <button
              onClick={() => setFilter('unread')}
              className={`py-4 px-2 border-b-2 font-medium transition-colors ${
                filter === 'unread'
                  ? 'border-teal-500 text-teal-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              Archive
              <span className="ml-2 text-gray-500">{unreadCount}</span>
            </button>
            <button
              className="py-4 px-2 border-b-2 border-transparent text-gray-600 hover:text-gray-900 font-medium transition-colors"
            >
              Favorite
              <span className="ml-2 text-gray-500">17</span>
            </button>
          </div>
        </div>
      </div>

      {/* Notifications List */}
      <div className="px-8 py-6">
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
          {filteredNotifications.length === 0 ? (
            <div className="text-center py-16">
              <Bell size={48} className="text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No notifications found</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {filteredNotifications.map((notif) => (
                <div
                  key={notif._id}
                  className={`flex items-start gap-4 p-4 hover:bg-gray-50 transition-colors ${
                    !notif.read ? 'bg-blue-50/30' : ''
                  }`}
                >
                  {/* Star Icon */}
                  <button className="p-1 hover:bg-gray-100 rounded transition-colors flex-shrink-0">
                    <Star size={18} className="text-gray-400" />
                  </button>

                  {/* Notification Icon */}
                  <div className="w-8 h-8 bg-gray-100 rounded flex items-center justify-center flex-shrink-0">
                    {notif.type === 'like' && '❤️'}
                    {notif.type === 'comment' && '💬'}
                    {notif.type === 'follow' && '👤'}
                    {!['like', 'comment', 'follow'].includes(notif.type) && '🔔'}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <p className="text-gray-900 text-sm leading-relaxed">
                      <span className="font-semibold">
                        {notif.sender?.username || 'Someone'}
                      </span>{' '}
                      {notif.message}
                    </p>
                    <span className="text-xs text-gray-500 mt-1 inline-block">
                      {new Date(notif.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </span>
                  </div>

                  {/* Read Indicator */}
                  <button
                    onClick={() => !notif.read && markAsRead(notif._id)}
                    className="flex-shrink-0"
                  >
                    <div className={`w-2.5 h-2.5 rounded-full ${
                      notif.read ? 'bg-gray-200' : 'bg-red-500'
                    }`} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Action Buttons */}
        {notifications.length > 0 && (
          <div className="flex items-center gap-3 mt-6">
            <button
              onClick={markAllAsRead}
              className="flex items-center gap-2 px-4 py-2 bg-teal-500 hover:bg-teal-600 text-white font-medium rounded-lg transition-colors"
            >
              <Check size={18} />
              Mark All as Read
            </button>
            <button
              onClick={clearReadNotifications}
              className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition-colors"
            >
              <Trash2 size={18} />
              Clear Read
            </button>
          </div>
        )}
      </div>
    </div>
  );
}