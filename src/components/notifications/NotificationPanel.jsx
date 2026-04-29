import React, { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { X, Bell, CheckCircle2, Clock, MessageCircle, CheckSquare, Calendar, Loader2 } from 'lucide-react';
import { clsx } from 'clsx';
import {
    fetchNotifications,
    markAsRead,
    selectNotifications,
    selectNotificationCount,
    selectNotificationLoading,
} from '../../store/slices/notificationSlice';

// Icon per notification type
const TYPE_META = {
    event: { icon: Calendar, color: 'bg-purple-100 text-purple-600' },
    message: { icon: MessageCircle, color: 'bg-blue-100 text-blue-600' },
    task: { icon: CheckSquare, color: 'bg-orange-100 text-orange-600' },
};

function timeAgo(dateStr) {
    if (!dateStr) return '';
    const diff = Math.floor((Date.now() - new Date(dateStr)) / 1000);
    if (diff < 60) return `${diff}s ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
}

export function NotificationPanel({ isOpen, onClose }) {
    const dispatch = useDispatch();
    const notifications = useSelector(selectNotifications);
    const count = useSelector(selectNotificationCount);
    const loading = useSelector(selectNotificationLoading);
    const panelRef = useRef(null);

    // Fetch when panel opens
    useEffect(() => {
        if (isOpen) dispatch(fetchNotifications());
    }, [isOpen, dispatch]);

    // Close on outside click
    useEffect(() => {
        const handler = (e) => {
            if (panelRef.current && !panelRef.current.contains(e.target)) onClose();
        };
        if (isOpen) document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, [isOpen, onClose]);

    const handleRead = (notif) => {
        if (!notif.read_at) dispatch(markAsRead(notif.id));
    };

    if (!isOpen) return null;

    return (
        <>
            {/* Backdrop */}
            <div className="fixed inset-0 bg-black/20 z-[65] backdrop-blur-[2px]" onClick={onClose} />

            {/* Panel */}
            <div
                ref={panelRef}
                className="fixed top-0 right-0 h-full w-full max-w-[360px] bg-white z-[70] shadow-2xl flex flex-col animate-in slide-in-from-right duration-300"
            >
                {/* Header */}
                <div className="flex items-center justify-between px-5 py-5 border-b border-gray-100 bg-gray-50/50 shrink-0">
                    <div>
                        <h2 className="text-lg font-extrabold text-gray-900">Notifications</h2>
                        {count > 0 && (
                            <p className="text-xs text-gray-400 mt-0.5">
                                {count} unread
                            </p>
                        )}
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 rounded-full text-gray-400 hover:text-gray-700 transition-colors"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto">
                    {loading ? (
                        <div className="flex items-center justify-center h-40">
                            <Loader2 size={28} className="animate-spin text-primary-400" />
                        </div>
                    ) : notifications.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-52 text-center px-6">
                            <div className="w-14 h-14 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                                <Bell size={24} className="text-gray-400" />
                            </div>
                            <p className="font-semibold text-gray-700">All caught up!</p>
                            <p className="text-xs text-gray-400 mt-1">No notifications yet.</p>
                        </div>
                    ) : (
                        <ul className="divide-y divide-gray-50">
                            {notifications.map((notif) => {
                                const meta = TYPE_META[notif.type] ?? { icon: Bell, color: 'bg-gray-100 text-gray-500' };
                                const IconComp = meta.icon;
                                const isUnread = !notif.read_at;

                                return (
                                    <li
                                        key={notif.id}
                                        onClick={() => handleRead(notif)}
                                        className={clsx(
                                            'flex gap-3 px-5 py-4 cursor-pointer transition-colors',
                                            isUnread ? 'bg-primary-50/40 hover:bg-primary-50/70' : 'hover:bg-gray-50'
                                        )}
                                    >
                                        {/* Icon */}
                                        <div className={clsx('w-10 h-10 rounded-full flex items-center justify-center shrink-0 mt-0.5', meta.color)}>
                                            <IconComp size={18} />
                                        </div>

                                        {/* Content */}
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-start justify-between gap-2">
                                                <p className={clsx('text-sm leading-snug', isUnread ? 'font-semibold text-gray-900' : 'font-medium text-gray-700')}>
                                                    {notif.title}
                                                </p>
                                                {isUnread && (
                                                    <span className="w-2 h-2 bg-primary-500 rounded-full shrink-0 mt-1.5" />
                                                )}
                                            </div>
                                            {notif.subtitle && (
                                                <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{notif.subtitle}</p>
                                            )}
                                            <div className="flex items-center gap-1 mt-1.5">
                                                <Clock size={10} className="text-gray-400" />
                                                <span className="text-[10px] text-gray-400">{timeAgo(notif.created_at)}</span>
                                                {notif.read_at && (
                                                    <>
                                                        <span className="text-gray-300 mx-1">·</span>
                                                        <CheckCircle2 size={10} className="text-green-400" />
                                                        <span className="text-[10px] text-green-500">Read</span>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </div>

                {/* Footer */}
                {notifications.length > 0 && (
                    <div className="px-5 py-3 border-t border-gray-100 bg-white shrink-0">
                        <button
                            onClick={() => dispatch(fetchNotifications())}
                            className="w-full text-xs text-primary-600 font-semibold hover:text-primary-700 transition-colors"
                        >
                            Refresh
                        </button>
                    </div>
                )}
            </div>
        </>
    );
}

export default NotificationPanel;
