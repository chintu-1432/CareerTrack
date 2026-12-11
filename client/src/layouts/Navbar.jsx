
import { useState, useRef, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

import {
  Bell, User, ChevronDown, Moon, Sun, Settings,
  Calendar, Briefcase, Target, LogOut, CheckCheck, Trash2
} from 'lucide-react';

export default function Navbar({ onMenuClick }) {
  const { user, logout, token } = useAuth();
  const navigate = useNavigate();

  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem('darkMode') === 'true'
  );

  const profileRef = useRef(null);
  const notificationsRef = useRef(null);

  // Dark mode
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem('darkMode', String(darkMode));
  }, [darkMode]);

  const toggleDarkMode = () => {
    setDarkMode(previous => !previous);
  };

  // Fetch notifications
  const fetchNotifications = useCallback(async () => {
    if (!token) {
      setNotifications([]);
      return;
    }

    try {
      const response = await api.get('/notifications');

      if (response.data.success) {
        setNotifications(response.data.notifications || []);
      }
    } catch (error) {
      console.error(
        'Failed to fetch notifications:',
        error.response?.data?.message || error.message
      );
    }
  }, [token]);

  // Fetch on login and refresh every 30 seconds
  useEffect(() => {
    if (!token) {
      setNotifications([]);
      return;
    }

    fetchNotifications();

    const interval = setInterval(fetchNotifications, 30000);

    return () => clearInterval(interval);
  }, [token, fetchNotifications]);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target)
      ) {
        setProfileOpen(false);
      }

      if (
        notificationsRef.current &&
        !notificationsRef.current.contains(event.target)
      ) {
        setNotificationsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const unreadCount = notifications.filter(
    notification => !notification.isRead
  ).length;

  // Notification icons
  const getNotificationIcon = (type) => {
    switch (type) {
      case 'interview':
        return <Calendar size={17} />;
      case 'application':
        return <Briefcase size={17} />;
      case 'task':
        return <Target size={17} />;
      default:
        return <Bell size={17} />;
    }
  };

  // Mark all notifications as read
  const handleMarkAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');

      setNotifications(previous =>
        previous.map(notification => ({
          ...notification,
          isRead: true
        }))
      );
    } catch (error) {
      console.error('Failed to mark notifications as read:', error);
    }
  };

  // Mark individual notification as read
  const handleNotificationClick = async (notification) => {
    try {
      if (!notification.isRead) {
        await api.patch(
          `/notifications/${notification._id}/read`
        );

        setNotifications(previous =>
          previous.map(item =>
            item._id === notification._id
              ? { ...item, isRead: true }
              : item
          )
        );
      }

      setNotificationsOpen(false);

      const destination = notification.link;

      if (
        typeof destination === 'string' &&
        destination.startsWith('/') &&
        !destination.startsWith('//')
      ) {
        navigate(destination);
      }
    } catch (error) {
      console.error('Failed to open notification:', error);
    }
  };

  // Delete notification
  const handleDeleteNotification = async (event, id) => {
    event.stopPropagation();

    try {
      await api.delete(`/notifications/${id}`);

      setNotifications(previous =>
        previous.filter(notification => notification._id !== id)
      );
    } catch (error) {
      console.error('Failed to delete notification:', error);
    }
  };

  return (
    <header className="navbar" role="banner">

      <button
        className="menu-btn"
        onClick={onMenuClick}
        aria-label="Toggle navigation menu"
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <line x1="3" y1="6" x2="21" y2="6" />
          <line x1="3" y1="12" x2="21" y2="12" />
          <line x1="3" y1="18" x2="21" y2="18" />
        </svg>
      </button>

      <div className="navbar-center">
        <h1 className="page-title">CareerTrack</h1>
      </div>

      <div className="navbar-actions">

        {/* Dark Mode */}
        <button
          className="icon-btn"
          onClick={toggleDarkMode}
          aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          title={darkMode ? 'Light mode' : 'Dark mode'}
        >
          {darkMode ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        {/* Notifications */}
        <div className="dropdown" ref={notificationsRef}>
          <button
            className="icon-btn notification-btn"
            onClick={() => {
              setNotificationsOpen(previous => !previous);
              setProfileOpen(false);
            }}
            aria-label={`Notifications, ${unreadCount} unread`}
            aria-expanded={notificationsOpen}
          >
            <Bell size={20} />

            {unreadCount > 0 && (
              <span className="notification-badge">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </button>

          {notificationsOpen && (
            <div className="dropdown-menu notification-menu" role="menu">

              <div className="dropdown-header">
                <h3>Notifications</h3>

                {unreadCount > 0 && (
                  <button
                    className="mark-all-read"
                    onClick={handleMarkAllRead}
                  >
                    <CheckCheck size={14} />
                    Mark all read
                  </button>
                )}
              </div>

              <div className="notification-list">
                {notifications.length === 0 ? (
                  <div className="notification-empty">
                    <Bell size={27} />
                    <p>You're all caught up!</p>
                    <span>No notifications available.</span>
                  </div>
                ) : (
                  notifications.map(notification => (
                    <div
                      key={notification._id}
                      className={`notification-item ${
                        !notification.isRead ? 'unread' : ''
                      }`}
                    >
                      <button
                        type="button"
                        className="notification-main"
                        onClick={() => handleNotificationClick(notification)}
                      >
                        <div
                          className={`notification-icon ${
                            notification.type || 'general'
                          }`}
                        >
                          {getNotificationIcon(notification.type)}
                        </div>

                        <div className="notification-content">
                          <p>
                            <strong>{notification.title}</strong>
                            {notification.message
                              ? ` - ${notification.message}`
                              : ''}
                          </p>

                          <span className="notification-time">
                            {notification.createdAt
                              ? new Date(notification.createdAt).toLocaleString()
                              : ''}
                          </span>
                        </div>

                        {!notification.isRead && (
                          <span className="notification-unread-dot" />
                        )}
                      </button>

                      <button
                        type="button"
                        className="notification-delete"
                        aria-label="Delete notification"
                        title="Delete notification"
                        onClick={(event) =>
                          handleDeleteNotification(event, notification._id)
                        }
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ))
                )}
              </div>

              <div className="dropdown-footer">
                <Link
                  to="/notifications"
                  className="view-all"
                  onClick={() => setNotificationsOpen(false)}
                >
                  View all notifications
                </Link>
              </div>

            </div>
          )}
        </div>

        {/* Profile */}
        <div className="dropdown profile-dropdown" ref={profileRef}>
          <button
            className="profile-btn"
            onClick={() => {
              setProfileOpen(previous => !previous);
              setNotificationsOpen(false);
            }}
            aria-label="User menu"
            aria-expanded={profileOpen}
          >
            <div className="user-avatar-navbar">
              {user?.name?.charAt(0).toUpperCase() || 'U'}
            </div>

            <span className="user-name-navbar">
              {user?.name || 'User'}
            </span>

            <ChevronDown size={16} />
          </button>

          {profileOpen && (
            <div className="dropdown-menu profile-menu">

              <div className="profile-menu-header">
                <div className="user-avatar-large">
                  {user?.name?.charAt(0).toUpperCase() || 'U'}
                </div>

                <div className="user-info-menu">
                  <p className="user-name-menu">
                    {user?.name || 'User'}
                  </p>

                  <p className="user-email-menu">
                    {user?.email || ''}
                  </p>
                </div>
              </div>

              <div className="dropdown-divider" />

              <Link
                to="/profile"
                className="dropdown-item"
                onClick={() => setProfileOpen(false)}
              >
                <User size={16} />
                <span>Profile</span>
              </Link>

              <Link
                to="/settings"
                className="dropdown-item"
                onClick={() => setProfileOpen(false)}
              >
                <Settings size={16} />
                <span>Settings</span>
              </Link>

              <div className="dropdown-divider" />

              <button
                className="dropdown-item logout-item"
                onClick={() => {
                  setProfileOpen(false);
                  logout();
                }}
              >
                <LogOut size={16} />
                <span>Logout</span>
              </button>

            </div>
          )}
        </div>

      </div>
    </header>
  );
}
