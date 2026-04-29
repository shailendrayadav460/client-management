import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { useAuth } from '../hooks/useAuth';
import {
    Bell,
    LogOut,
    Search,
    CheckSquare,
    Calendar,
    Phone,
    MessageCircle,
    PieChart,
    FileText,
    Users,
    Activity,
    ArrowRight,
    Shirt,
    Sparkles,
    Loader2
} from 'lucide-react';
import { clsx } from 'clsx';
import { SmartAIAssistant } from '../components/dashboard/SmartAIAssistant';
import { ContactCard } from '../components/contact/ContactCard';
import { selectMappedUsers, selectUserLoading } from '../store/slices/userSlice';
import { selectChatData, fetchChats } from '../store/slices/chatSlice';
import { NotificationPanel } from '../components/notifications/NotificationPanel';
import { selectNotificationCount, fetchNotifications } from '../store/slices/notificationSlice';

const quickAccess = [
    // ... (omitted for brevity in replacementContent, but will keep original lines in file)
    { icon: CheckSquare, label: 'Tasks', color: 'bg-blue-50 text-blue-600', link: 'tasks' },
    { icon: Calendar, label: 'Calendar', color: 'bg-purple-50 text-purple-600', link: 'calendar' },
    { icon: Phone, label: 'Call', color: 'bg-green-50 text-green-600', link: 'call' },
    { icon: MessageCircle, label: 'Chat', color: 'bg-pink-50 text-pink-600', link: 'chat' },
    { icon: PieChart, label: 'Reports', color: 'bg-indigo-50 text-indigo-600', link: 'report-card' },
    { icon: FileText, label: 'Docs', color: 'bg-yellow-50 text-yellow-600', link: 'documents' },
    { icon: Users, label: 'Meetings', color: 'bg-teal-50 text-teal-600', link: 'meetings' },
    { icon: Activity, label: 'Fitness', color: 'bg-orange-50 text-primary-600', link: 'fitness' },
    { icon: Sparkles, label: 'Assistant', color: 'bg-gradient-to-br from-orange-100 to-rose-100 text-rose-600', link: 'assistant' },
    { icon: Shirt, label: 'Outfit', color: 'bg-rose-50 text-rose-600', link: 'outfit' }
];

export function Home() {
    const { user, logout } = useAuth();
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const mappedUsers = useSelector(selectMappedUsers);
    const chats = useSelector(selectChatData);
    const isUserLoading = useSelector(selectUserLoading);
    const unreadCount = useSelector(selectNotificationCount);

    const [showNotifications, setShowNotifications] = useState(false);

    useEffect(() => {
        dispatch(fetchChats());
        dispatch(fetchNotifications()); // pre-load count for badge
    }, [dispatch]);

    const handleAction = (type, person) => {
        if (type === 'message') {
            navigate(`/chat/${window.btoa(person.id)}`);
        } else if (type === 'call' || type === 'video') {
            navigate(`/call?userId=${person.id}&userName=${encodeURIComponent(person.name)}&type=${type}`);
        }
    };

    return (
        <div className="pb-24 pt- safe-top">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-6 sticky top-0 bg-gray-50/90 backdrop-blur-sm z-10 transition-all">
                <div className="flex items-center gap-3">
                    <div className="relative">
                        {/* Avatar */}
                        <div className="w-10 h-10 rounded-full bg-gray-200 overflow-hidden ring-2 ring-white shadow-sm">
                            <img
                                src={user?.avatar || user?.profile_image || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"}
                                alt="User"
                                onError={(e) => { e.target.onerror = null; e.target.src = `https://ui-avatars.com/api/?name=${user?.name || 'User'}&background=random`; }}
                            />
                        </div>
                        <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
                    </div>
                    <div>
                        <p className="text-xs text-gray-500 font-medium tracking-wide text-transform uppercase">Welcome back</p>
                        <h2 className="text-lg font-bold text-gray-900 leading-tight">{user?.name || 'Guest'}</h2>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setShowNotifications(true)}
                        className="p-2 bg-white rounded-full text-gray-600 shadow-sm border border-gray-100 relative hover:bg-gray-50 transition-colors"
                    >
                        <Bell size={20} />
                        {unreadCount > 0 && (
                            <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] bg-red-500 text-white text-[9px] font-bold rounded-full border-2 border-white flex items-center justify-center px-1">
                                {unreadCount > 99 ? '99+' : unreadCount}
                            </span>
                        )}
                    </button>

                    <button
                        onClick={logout}
                        className="p-2 bg-white/80 backdrop-blur-md rounded-full shadow-lg border border-gray-100/50 text-gray-500 hover:text-rose-500 transition-all hover:scale-110 active:scale-95 group"
                    >
                        <LogOut size={20} className="group-hover:translate-x-0.5 transition-transform" />
                    </button>
                </div>
            </div>

            <div className="px-6 space-y-4">
                {/* Smart AI Assistant */}
                <div className="mt-1">
                    <SmartAIAssistant />
                </div>



                {/* Quick Access */}
                <div>
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-bold text-gray-900">Quick Access</h3>
                        <button className="text-primary-600 text-sm font-semibold hover:text-primary-700">See All</button>
                    </div>
                    <div className="grid grid-cols-4 gap-4">
                        {quickAccess.map((item, index) => (
                            <button
                                key={index}
                                onClick={() => navigate(item.link)}
                                className="flex flex-col items-center gap-2 group"
                            >
                                <div className={clsx("w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-300 shadow-sm group-hover:shadow-md group-active:scale-90", item.color)}>
                                    <item.icon size={24} />
                                </div>
                                <span className="text-[11px] font-medium text-gray-600 group-hover:text-gray-900 transition-colors">{item.label}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Recent Activity Section (Optional filler) */}
                <div>
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-bold text-gray-900">Recent Activity</h3>
                    </div>
                    <Card className="flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors cursor-pointer">
                        <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                            <FileText size={20} />
                        </div>
                        <div className="flex-1">
                            <h4 className="text-sm font-bold text-gray-900">Project Report Updated</h4>
                            <p className="text-xs text-gray-500">2 mins ago</p>
                        </div>
                        <ArrowRight size={16} className="text-gray-300" />
                    </Card>
                    {/* We Always Here Section */}
                    <div className="mt-6 mb-8">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-bold text-gray-900">We are always here</h3>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {isUserLoading ? (
                                <div className="col-span-full flex flex-col items-center justify-center py-10 text-gray-400">
                                    <Loader2 className="w-6 h-6 animate-spin mb-2" />
                                    <p className="text-xs font-medium">Syncing contacts...</p>
                                </div>
                            ) : mappedUsers.length > 0 ? (
                                mappedUsers.map((user) => (
                                    <ContactCard
                                        key={user.id}
                                        name={user.name}
                                        role={user.role}
                                        avatarUrl={user.avatar}
                                        onAction={(type) => handleAction(type, user)}
                                    />
                                ))
                            ) : (
                                <div className="col-span-full text-center py-10 text-gray-500">
                                    <p className="text-sm">No contacts assigned yet.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Notification Panel */}
            <NotificationPanel
                isOpen={showNotifications}
                onClose={() => setShowNotifications(false)}
            />
        </div>
    );
}
