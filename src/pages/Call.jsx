import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { ChevronLeft, Loader2 } from 'lucide-react';
import { ContactCard } from '../components/contact/ContactCard';
import AgoraCallKit from '../agora/AgoraCallKit';
import { selectMappedUsers, selectUserLoading, selectCurrentUser } from '../store/slices/userSlice';
import { selectChatData, fetchChats } from '../store/slices/chatSlice';
import { useSocket } from '../context/SocketContext';

export function Call() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const socket = useSocket();
    const [inCall, setInCall] = useState(false);
    const [selectedChannel, setSelectedChannel] = useState(null);
    const mappedUsers = useSelector(selectMappedUsers);
    const chats = useSelector(selectChatData);
    const isLoading = useSelector(selectUserLoading);
    const currentUser = useSelector(selectCurrentUser);

    useEffect(() => {
        dispatch(fetchChats());
    }, [dispatch]);

    // Handle channel from URL
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const channel = params.get('channel');
        if (channel) {
            setSelectedChannel(channel);
            setInCall(true);
        }
    }, []);

    const handleAction = (type, person) => {
        if (type === 'message') {
            navigate(`/chat/${window.btoa(person.id)}`);
        } else if (type === 'call' || type === 'video') {
            const channel = `call_${person.id}_${currentUser.id}`;
            setSelectedChannel(channel);

            if (socket) {
                socket.emit("call-room", {
                    room: channel,
                    user: currentUser,
                    type: type,
                });
            }

            setInCall(true);
        }
    };

    return (
        <div className="pb-28 pt- safe-top min-h-screen bg-gradient-to-br from-orange-50 via-white to-rose-50/50">
            {/* Header */}
            {!inCall && (
                <div className="bg-white/60 backdrop-blur-md z-20 pt-4 pb-3 px-6 border-b border-white/50 sticky top-0 shadow-sm">
                    <div className="flex items-center gap-2">
                        <button onClick={() => navigate('/')} className="p-1.5 -ml-2 hover:bg-white/80 rounded-full text-gray-500 hover:text-gray-800 transition-colors">
                            <ChevronLeft size={20} />
                        </button>
                        <div>
                            <h1 className="text-lg font-bold text-gray-900 leading-none">Contact Options</h1>
                            <p className="text-[10px] text-gray-500 font-medium mt-0.5">Quick access to your team</p>
                        </div>
                    </div>
                </div>
            )}

            {/* Call UI */}
            {inCall ? (
                <AgoraCallKit
                    onLeave={() => {
                        setInCall(false);
                        setSelectedChannel(null);
                    }}
                    channel={selectedChannel}
                />
            ) : (
                /* Contacts Grid */
                <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-3">
                    {isLoading ? (
                        <div className="col-span-full flex flex-col items-center justify-center py-20 text-gray-400">
                            <Loader2 className="w-8 h-8 animate-spin mb-2" />
                            <p className="text-sm font-medium">Loading contacts...</p>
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
                        <div className="col-span-full text-center py-20 text-gray-500">
                            <p className="text-sm">No contacts available.</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

export default Call;
