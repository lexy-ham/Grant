import React, { useState } from 'react';
import { Bell, X, Check, Trash2 } from 'lucide-react';
import { useNotifications, type Notification } from '@/context/NotificationContext';
import { useTime } from '@/context/TimeContext';
import CountdownTimer from './CountdownTimer';

interface NotificationPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const NotificationItem: React.FC<{ notification: Notification }> = ({ notification }) => {
  const { markAsRead, removeNotification } = useNotifications();
  const { getRelativeTime } = useTime();

  const getIcon = (type: string) => {
    switch (type) {
      case 'welcome':
      case 'greeting':
        return '👋';
      case 'withdrawal_reminder':
        return '💰';
      case 'discount':
        return '🎁';
      case 'success':
        return '✅';
      default:
        return '📢';
    }
  };

  const getBgColor = (type: string) => {
    switch (type) {
      case 'welcome':
      case 'greeting':
        return 'bg-blue-50 border-blue-200';
      case 'withdrawal_reminder':
        return 'bg-amber-50 border-amber-200';
      case 'discount':
        return 'bg-green-50 border-green-200';
      case 'success':
        return 'bg-emerald-50 border-emerald-200';
      default:
        return 'bg-slate-50 border-slate-200';
    }
  };

  return (
    <div
      className={`p-4 border-b last:border-b-0 ${getBgColor(notification.type)} ${
        !notification.read ? 'border-l-4 border-l-cyan-600' : ''
      }`}
    >
      <div className="flex items-start gap-3">
        <span className="text-2xl">{getIcon(notification.type)}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h4 className="font-semibold text-sm text-slate-800">{notification.title}</h4>
            <span className="text-xs text-slate-500 whitespace-nowrap">
              {getRelativeTime(notification.timestamp)}
            </span>
          </div>
          <p className="text-sm text-slate-600 mt-1">{notification.message}</p>
          
          {notification.expiresAt && (
            <div className="mt-2 flex items-center gap-2">
              <span className="text-xs text-slate-500">Expires in:</span>
              <CountdownTimer 
                targetDate={notification.expiresAt} 
                format="compact" 
                className="text-xs text-amber-600 font-medium"
              />
            </div>
          )}
          
          {notification.action && (
            <button
              onClick={notification.action.onClick}
              className="mt-2 text-sm text-cyan-700 hover:text-cyan-800 font-medium"
            >
              {notification.action.label}
            </button>
          )}
        </div>
        <div className="flex flex-col gap-1">
          {!notification.read && (
            <button
              onClick={() => markAsRead(notification.id)}
              className="p-1 hover:bg-white rounded-full transition-colors"
              title="Mark as read"
            >
              <Check className="w-4 h-4 text-slate-400" />
            </button>
          )}
          <button
            onClick={() => removeNotification(notification.id)}
            className="p-1 hover:bg-white rounded-full transition-colors"
            title="Delete"
          >
            <Trash2 className="w-4 h-4 text-slate-400" />
          </button>
        </div>
      </div>
    </div>
  );
};

const NotificationPanel: React.FC<NotificationPanelProps> = ({ isOpen, onClose }) => {
  const { notifications, unreadCount, markAllAsRead, clearAll } = useNotifications();
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const filteredNotifications = filter === 'unread' 
    ? notifications.filter(n => !n.read) 
    : notifications;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-end p-4 pt-20">
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[80vh] overflow-hidden animate-in slide-in-from-right-4 duration-300">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="relative">
              <Bell className="w-6 h-6 text-slate-700" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </div>
            <div>
              <h3 className="font-semibold text-slate-800">Notifications</h3>
              <p className="text-xs text-slate-500">
                {unreadCount} unread • {notifications.length} total
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        {/* Filter Tabs */}
        <div className="flex border-b border-slate-100">
          <button
            onClick={() => setFilter('all')}
            className={`flex-1 py-2 text-sm font-medium transition-colors ${
              filter === 'all' 
                ? 'text-cyan-700 border-b-2 border-cyan-700' 
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setFilter('unread')}
            className={`flex-1 py-2 text-sm font-medium transition-colors ${
              filter === 'unread' 
                ? 'text-cyan-700 border-b-2 border-cyan-700' 
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Unread ({unreadCount})
          </button>
        </div>

        {/* Actions */}
        {notifications.length > 0 && (
          <div className="flex items-center justify-between px-4 py-2 bg-slate-50 border-b border-slate-100">
            <button
              onClick={markAllAsRead}
              className="text-xs text-cyan-700 hover:text-cyan-800 font-medium"
            >
              Mark all as read
            </button>
            <button
              onClick={clearAll}
              className="text-xs text-red-600 hover:text-red-700 font-medium"
            >
              Clear all
            </button>
          </div>
        )}

        {/* Notification List */}
        <div className="overflow-y-auto max-h-[50vh]">
          {filteredNotifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Bell className="w-12 h-12 text-slate-300 mb-3" />
              <p className="text-slate-500">
                {filter === 'unread' ? 'No unread notifications' : 'No notifications yet'}
              </p>
            </div>
          ) : (
            filteredNotifications.map(notification => (
              <NotificationItem key={notification.id} notification={notification} />
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default NotificationPanel;
