import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Home, Zap, Layers, User, Bell, FileText, BarChart3, PenSquare, LogOut } from 'lucide-react';
import useNotifications from '../hooks/useNotifications';

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { unreadCount } = useNotifications();
  const [isOpen, setIsOpen] = useState(true);
  
  const token = localStorage.getItem('token');
  const currentUserId = token 
    ? (() => {
        try {
          return JSON.parse(atob(token.split('.')[1])).id;
        } catch {
          return null;
        }
      })()
    : null;

  // Store sidebar state globally
  useEffect(() => {
    window.sidebarOpen = isOpen;
    window.dispatchEvent(new Event('sidebarToggle'));
  }, [isOpen]);

  if (['/login', '/register', '/posts'].includes(location.pathname)) {
    return null;
  }

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  const navItems = [
    { path: '/', label: 'Home', icon: Home },
    { path: '/lace', label: 'Lace', icon: Zap },
    { path: '/sections', label: 'Sections', icon: Layers },
  ];

  const userItems = currentUserId ? [
    { path: `/user/${currentUserId}`, label: 'Profile', icon: User },
    { path: '/notifications', label: 'Notifications', icon: Bell, badge: unreadCount },
    { path: '/drafts', label: 'Drafts', icon: FileText },
    { path: '/analytics', label: 'Analytics', icon: BarChart3 },
  ] : [];

  return (
    <>
      {/* Hamburger Toggle Button - Fixed, no layout space */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed top-4 left-4 z-50 p-2.5 bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md transition-all"
      >
        <svg 
          className="w-5 h-5 text-gray-700" 
          fill="none" 
          viewBox="0 0 24 24" 
          stroke="currentColor"
        >
          {isOpen ? (
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          ) : (
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          )}
        </svg>
      </button>

      {/* Sidebar */}
      <div className={`w-64 h-screen border-r border-gray-200 bg-white flex flex-col fixed left-0 top-0 transition-transform duration-300 ease-in-out z-40 ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        {/* Logo */}
        <div className="p-6 border-b border-gray-200">
          <div 
            className="flex items-center gap-2 cursor-pointer"
            onClick={() => navigate('/')}
          >
            <div className="w-8 h-8 bg-gradient-to-br from-teal-500 to-teal-600 rounded flex items-center justify-center text-white font-bold text-lg">
              M
            </div>
            <span className="text-xl font-bold text-gray-900">MyBlog</span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg mb-1 transition-all ${
                  isActive
                    ? 'bg-gray-900 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <Icon size={20} />
                <span className="font-medium">{item.label}</span>
              </button>
            );
          })}

          {userItems.length > 0 && (
            <div className="mt-6 pt-4 border-t border-gray-200">
              {userItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <button
                    key={item.path}
                    onClick={() => navigate(item.path)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg mb-1 transition-all ${
                      isActive
                        ? 'bg-gray-900 text-white'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <Icon size={20} />
                    <span className="font-medium">{item.label}</span>
                    {item.badge > 0 && (
                      <span className="ml-auto bg-red-500 text-white text-xs font-semibold px-2 py-0.5 rounded-full">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </nav>

        {/* Bottom Actions */}
        {currentUserId && (
          <div className="p-3 border-t border-gray-200 space-y-2">
            <button
              onClick={() => navigate('/posts')}
              className="w-full bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 text-white font-semibold py-3 rounded-lg flex items-center justify-center gap-2 transition-all"
            >
              <PenSquare size={18} />
              Write
            </button>
            <button
              onClick={handleLogout}
              className="w-full text-red-500 hover:bg-red-50 py-2 rounded-lg flex items-center justify-center gap-2 transition-all"
            >
              <LogOut size={18} />
              Logout
            </button>
          </div>
        )}
      </div>
    </>
  );
}