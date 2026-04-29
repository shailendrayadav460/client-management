import React, { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ManualLoginForm from './components/login/ManualLoginForm';
import Layout from './components/Layout';
import { cn } from './utils/cn';
import { useAuth } from './hooks/useAuth';
import ProtectedRoute from './components/ProtectedRoute';
import PublicRoute from './components/PublicRoute';
import { useDispatch, useSelector } from 'react-redux';
import { fetchUserProfile } from './store/slices/userSlice';
import { fetchNotifications } from './store/slices/notificationSlice';
import CallNotify from './components/CallNotify';
import { useSocket } from './context/SocketContext';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Pages
import { Home } from './pages/Home';
import { Tasks } from './pages/Tasks';
import { Calendar } from './pages/Calendar';
import { Call } from './pages/Call';
import { CallRoom } from './pages/CallRoom';
import { Chat } from './pages/Chat';
import { Finance } from './pages/Finance';
import { Fitness } from './pages/Fitness';
import { Profile } from './pages/Profile';
import { Outfit } from './pages/Outfit';
import { Assistant } from './pages/Assistant';
import { Reports } from './pages/Reports';
import Document from './pages/Document';
import DocumentInfo from './pages/DocumentInfo';
import Meetings from './pages/Meetings';

import { ReportCard } from './pages/ReportCard';
import { HealthReport } from './pages/reports/HealthReport';
import { BillsReport } from './pages/reports/BillsReport';
import { FinanceReport } from './pages/reports/FinanceReport';
import { FinanceEstateReport } from './pages/reports/FinanceEstateReport';
import { FinanceCashFlowReport } from './pages/reports/FinanceCashFlowReport';
import { StocksReport } from './pages/reports/StocksReport';

// Global Socket Listener Component
const GlobalSocketListener = () => {
    const socket = useSocket();
    const { user } = useAuth();
    const dispatch = useDispatch();

    useEffect(() => {
        if (!socket || !user) return;

        const handleMessage = (message) => {
            // Only notify if we are the receiver (message.data.sender.id !== user.id usually)
            // Or if the message is explicitly directed to us
            // Adjusted logic based on old client:
            if (message?.data?.sender?.id !== user.id) {
                // Play audio
                const audio = new Audio('/assets/audio/notification.wav');
                audio.play().catch(e => console.log("Audio play blocked by browser:", e));

                // Dispatch toast
                const senderName = message?.data?.sender?.name || 'Someone';
                const msgContent = message?.data?.mime_type === 'text/html'
                    ? message?.data?.message?.replace(/<[^>]*>?/gm, '') // Strip HTML tags for clean toast
                    : 'has sent you a file';

                toast.info(
                    <div>
                        <div className="font-bold text-gray-900 text-sm">{senderName}</div>
                        <div className="text-gray-600 text-xs mt-1 truncate max-w-xs">{msgContent}</div>
                    </div>,
                    {
                        position: "top-right",
                        autoClose: 4000,
                        hideProgressBar: false,
                        closeOnClick: true,
                        pauseOnHover: true,
                        draggable: true,
                        progress: undefined,
                        theme: "light",
                        className: "rounded-2xl shadow-xl border border-gray-100 p-4",
                        onClick: () => {
                            // User clicked the toast. We can route them or open a panel.
                            // For now, syncing unread counts when they receive one is good:
                            dispatch(fetchNotifications());
                        }
                    }
                );

                // Keep notification list count fresh
                dispatch(fetchNotifications());
            }
        };

        socket.on('message', handleMessage);

        // Also track standard "notification" events if they are broadcasted
        const handleNotification = (notif) => {
            dispatch(fetchNotifications());
            toast.info(
                <div>
                    <div className="font-bold text-gray-900 text-sm">{notif?.title || 'New Notification'}</div>
                    <div className="text-gray-600 text-xs mt-1">{notif?.message || 'You have a new update.'}</div>
                </div>,
                {
                    position: "top-right",
                    autoClose: 4000,
                    className: "rounded-2xl shadow-xl border border-gray-100 p-4"
                }
            );
        };

        socket.on('notification', handleNotification);

        return () => {
            socket.off('message', handleMessage);
            socket.off('notification', handleNotification);
        };
    }, [socket, user, dispatch]);

    return null;
};

const App = () => {
    const { isAuthenticated, loading } = useAuth();
    const dispatch = useDispatch();

    // Populate Redux user mappings once the user is authenticated
    useEffect(() => {
        if (isAuthenticated) {
            dispatch(fetchUserProfile());
        }
    }, [isAuthenticated, dispatch]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
            </div>
        );
    }

    return (
        <div className={cn(
            "min-h-screen bg-gray-50 font-sans text-gray-900 transition-all duration-500",
            isAuthenticated ? "block" : "flex items-center justify-center p-4 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] bg-opacity-50"
        )}>
            {/* Toast Notifications Container */}
            <ToastContainer
                position="top-right"
                autoClose={4000}
                hideProgressBar={false}
                newestOnTop={true}
                closeOnClick
                rtl={false}
                pauseOnFocusLoss
                draggable
                pauseOnHover
                theme="light"
            />

            {/* Background Decor - Only show for login screens */}
            {!isAuthenticated && (
                <div className="fixed inset-0 overflow-hidden pointer-events-none">
                    <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-gradient-to-br from-orange-200/40 to-rose-200/40 rounded-full blur-[120px] animate-pulse" />
                    <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-gradient-to-tl from-blue-200/40 to-purple-200/40 rounded-full blur-[120px] animate-pulse delay-1000" />
                </div>
            )}

            <div className={cn(
                "relative z-10 w-full",
                !isAuthenticated && "flex flex-col items-center justify-center min-h-screen"
            )}>
                {isAuthenticated && (
                    <>
                        <CallNotify />
                        <GlobalSocketListener />
                    </>
                )}
                <Routes>
                    {/* Public Route: Login */}
                    <Route element={<PublicRoute />}>
                        <Route path="/login" element={<ManualLoginForm />} />
                    </Route>

                    {/* Protected Routes */}
                    <Route element={<ProtectedRoute />}>
                        <Route path="/" element={<Layout />}>
                            <Route index element={<Home />} />
                            <Route path="tasks" element={<Tasks />} />
                            <Route path="calendar" element={<Calendar />} />
                            <Route path="call" element={<Call />} />
                            <Route path="call/:channel" element={<CallRoom />} />
                            <Route path="chat" element={<Chat />} />
                            <Route path="chat/:id" element={<Chat />} />
                            <Route path="finance" element={<Finance />} />
                            <Route path="fitness" element={<Fitness />} />
                            <Route path="profile" element={<Profile />} />
                            <Route path="outfit" element={<Outfit />} />
                            <Route path="assistant" element={<Assistant />} />

                            {/* Replaced Mock Route with ported component */}
                            <Route path="documents" element={<Document />} />
                            <Route path="information/:id" element={<DocumentInfo />} />
                            <Route path="meetings" element={<Meetings />} />
                            <Route path="reports" element={<Reports />} />

                            {/* Report Card Module */}
                            <Route path="report-card">
                                <Route index element={<ReportCard />} />
                                <Route path="health" element={<HealthReport />} />
                                <Route path="finance">
                                    <Route index element={<FinanceReport />} />
                                    <Route path="estate" element={<FinanceEstateReport />} />
                                    <Route path="cash-flow" element={<FinanceCashFlowReport />} />
                                </Route>
                                <Route path="bills" element={<BillsReport />} />
                                <Route path="stocks" element={<StocksReport />} />
                            </Route>
                        </Route>
                    </Route>

                    {/* Fallback */}
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </div>
        </div>
    );
};

export default App;
