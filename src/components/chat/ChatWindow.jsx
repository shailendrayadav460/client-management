import React, { useEffect, useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Send, MoreVertical, Phone, Video, ChevronLeft } from 'lucide-react';
import { clsx } from 'clsx';
import moment from 'moment';
import { addMessageToGroup } from '../../store/slices/chatSlice';
import { selectCurrentUser } from '../../store/slices/userSlice';
import { useSocket } from '../../context/SocketContext';

export function ChatWindow({ chat, onBack }) {
    const dispatch = useDispatch();
    const socket = useSocket();
    const currentUser = useSelector(selectCurrentUser);

    // Get current messages from the chat prop. Make sure it's updated via Redux if global state changes.
    // Redux gives us access to chats. We find the chat by ID.
    const chats = useSelector(state => state.chat.chats);
    const activeChat = chats.find(c => String(c.id) === String(chat?.id)) || chat;
    const currentMessages = activeChat?.messages ? [...activeChat.messages] : [];
    const isLoading = false; // Messages are preloaded from /messages/all in chats array

    const [inputText, setInputText] = useState('');
    const [typing, setTyping] = useState(null);

    const messagesEndRef = useRef(null);
    const chatBodyRef = useRef(null);

    const chatId = activeChat?.id;

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    // In Old Client, messages are loaded initially from /messages/all, so fetch1to1Messages is removed.
    useEffect(() => {
        if (socket && chatId) {
            // Some backends require you to join standard rooms, though Old Client relied on default setup or emitting message.
            socket.emit('join', { room: `room_${chatId}` });
        }
    }, [chatId, socket]);

    useEffect(() => {
        if (!socket) return;

        const handleMessage = (message) => {
            const data = message.data || message;
            // The message object should be added to the group it belongs to
            if (String(data.group_id) === String(chatId) || (data.room && data.room === `room_${chatId}`)) {
                dispatch(addMessageToGroup({ groupId: chatId, message: data }));
                scrollToBottom();
            }
        };

        const handleTyping = (data) => {
            if (data.user && String(data.user.id) !== String(currentUser?.id)) {
                setTyping(data);
                setTimeout(() => setTyping(null), 2000);
            }
        };

        socket.on('message', handleMessage);
        socket.on('typing', handleTyping);

        return () => {
            socket.off('message', handleMessage);
            socket.off('typing', handleTyping);
        };
    }, [socket, chatId, dispatch, currentUser?.id]);

    useEffect(() => {
        scrollToBottom();
    }, [currentMessages, typing]);

    const handleSendMessage = () => {
        const msgText = inputText.trim();
        if (!msgText || !chatId || !socket || !currentUser?.id) return;

        // Constructing exactly as Old Client "send" method
        const messageData = {
            message: msgText,
            mime_type: "text/html",
            group_id: chatId,
            room: `room_${chatId}`,
            token: localStorage.getItem("AUTH_TOKEN"),
        };

        socket.emit("message", messageData);

        // Optimistic UI update
        const optimisticMsg = {
            ...messageData,
            sender: currentUser,
            created_at: moment.utc().format("YYYY-MM-DD HH:mm:ss")
        };
        dispatch(addMessageToGroup({ groupId: chatId, message: optimisticMsg }));

        setInputText('');
        setTyping(null);
    };

    const handleInputTyping = (e) => {
        setInputText(e.target.value);
        if (socket && chatId && currentUser) {
            socket.emit('typing', {
                room: `room_${chatId}`,
                user: currentUser
            });
        }
    };

    const handleCallClick = (type) => {
        if (!socket || !chatId || !currentUser) return;

        let room = `room_${chatId}`;
        const roomname = btoa(room);
        const params = `scrollbars=no,resizable=no,status=no,location=no,toolbar=no,menubar=no,width=1000,height=700,left=100,top=100`;

        // Exact payload to match Old Client CallNotify expectations
        const callingData = {
            room: room,
            type: type,
            user: {
                id: currentUser.id,
                name: currentUser.name,
                avatar: currentUser.avatar
            }
        };

        socket.emit("call-room", callingData);
        window.open(`/call/${room}/?CALLER=${currentUser.id}`, 'video-call', params);
    };

    if (!activeChat) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center bg-[#f8f9fc] text-gray-400 relative h-full">
                <div className="absolute inset-0 pointer-events-none opacity-[0.03] bg-[url('https://grainy-gradients.vercel.app/noise.svg')]"></div>
                <div className="w-24 h-24 rounded-full bg-white flex items-center justify-center mb-6 shadow-sm relative z-10">
                    <Send size={40} className="text-gray-200 translate-x-1" />
                </div>
                <p className="font-bold text-[11px] uppercase tracking-[0.3em] text-gray-400 relative z-10">Select a chat to start</p>
            </div>
        );
    }

    const isGroup = activeChat.users && activeChat.users.length > 1;
    const headerTitle = isGroup ? "Life Navigator - Professional" : (activeChat.users[0]?.name || "Unknown");
    const headerRole = isGroup ? "Support Group" : (activeChat.users[0]?.role || "Member");
    const headerAvatar = isGroup ? "https://live.avertisystems.com/assets/img/group.png" : activeChat.users[0]?.avatar;

    return (
        <div className="flex flex-col h-full bg-[#f1f5f9] overflow-hidden relative">
            {/* Header */}
            <header className="bg-white/95 backdrop-blur-sm px-6 py-4 pt-safe shadow-sm z-30 flex justify-between items-center shrink-0 border-b border-gray-100">
                <div className="flex items-center gap-4 min-w-0">
                    <button
                        onClick={onBack}
                        className="p-1 -ml-1 text-[#94a3b8] hover:text-[#1e293b] transition-colors group-btn"
                        aria-label="Back to contacts"
                    >
                        <ChevronLeft size={24} className="group-hover:-translate-x-0.5 transition-transform" />
                    </button>
                    <div className="relative">
                        <div className="w-11 h-11 rounded-2xl bg-orange-50 flex items-center justify-center shrink-0 overflow-hidden border border-gray-100 shadow-sm">
                            <img src={headerAvatar} alt={headerTitle} className="w-full h-full object-cover" />
                        </div>
                        <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-[#22c55e] border-2 border-white rounded-full shadow-sm"></div>
                    </div>
                    <div className="min-w-0">
                        <h3 className="font-bold text-[#1e293b] text-[16px] leading-tight truncate tracking-tight">{headerTitle}</h3>
                        <p className="text-[9px] text-[#94a3b8] font-bold uppercase tracking-wider mt-0.5">{headerRole}</p>
                    </div>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                    <button onClick={() => handleCallClick('audio')} className="text-[#94a3b8] hover:text-[#f97316] transition-colors active:scale-90 p-1">
                        <Phone size={20} strokeWidth={1.5} />
                    </button>
                    <button onClick={() => handleCallClick('video')} className="text-[#94a3b8] hover:text-[#f97316] transition-colors active:scale-90 p-1">
                        <Video size={22} strokeWidth={1.5} />
                    </button>
                    <button className="text-[#94a3b8] hover:text-gray-600 transition-colors p-1">
                        <MoreVertical size={18} />
                    </button>
                </div>
            </header>

            {/* Content Area */}
            <div ref={chatBodyRef} className="flex-1 overflow-y-auto px-6 py-8 space-y-8 scroll-smooth relative">
                {isLoading && (
                    <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-full shadow-[0_4px_12px_rgba(0,0,0,0.05)] border border-gray-100 flex items-center gap-2">
                        <div className="w-3.5 h-3.5 rounded-full animate-spin border-2 border-orange-100 border-t-orange-500"></div>
                        <span className="text-[9px] font-bold uppercase tracking-wider text-orange-600">Fetching</span>
                    </div>
                )}

                <div className="absolute inset-0 pointer-events-none opacity-[0.04] bg-[url('https://grainy-gradients.vercel.app/noise.svg')] z-0"></div>

                {currentMessages.length > 0 ? (
                    <div className="relative z-10 space-y-6">
                        {currentMessages.map((msg, idx) => {
                            const isMe = String(msg.sender?.id || msg.sender_id) === String(currentUser?.id);
                            return (
                                <div key={msg.id || idx} className={clsx("flex flex-col", isMe ? "items-end" : "items-start")}>
                                    {!isMe && isGroup && (
                                        <div className="flex items-center gap-1.5 mb-1 ml-1">
                                            {msg.sender?.avatar && <img src={msg.sender.avatar} className="w-4 h-4 rounded-full" alt="avatar" />}
                                            <span className="text-[10px] font-bold text-gray-400">{msg.sender?.name}</span>
                                        </div>
                                    )}
                                    <div className={clsx(
                                        "px-4 py-3 rounded-[20px] text-[13.5px] leading-relaxed shadow-sm max-w-[85%] transition-shadow hover:shadow-md",
                                        isMe
                                            ? "bg-[#f97316] text-white rounded-br-none"
                                            : "bg-white text-[#334155] rounded-bl-none border border-gray-100/50"
                                    )}>
                                        <div dangerouslySetInnerHTML={{ __html: msg.message }} />
                                    </div>
                                    <div className="flex items-center gap-2 mt-2 px-1">
                                        <span className="text-[9px] text-[#94a3b8] font-bold tracking-widest uppercase">
                                            {moment(msg.created_at || new Date()).format('hh:mm A')}
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center h-full relative z-10 opacity-40">
                        <div className="w-24 h-24 rounded-full bg-white flex items-center justify-center mb-6 shadow-sm">
                            <Send size={40} className="text-gray-200 translate-x-1" />
                        </div>
                        <p className="text-[12px] font-bold uppercase tracking-[0.4em] text-gray-500">Start a new conversation</p>
                    </div>
                )}

                {typing && (
                    <div className="relative z-10 flex items-center gap-3 animate-pulse">
                        <div className="flex gap-1 bg-white p-2.5 rounded-2xl shadow-sm border border-gray-100">
                            <span className="w-1 h-1 bg-orange-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                            <span className="w-1 h-1 bg-orange-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                            <span className="w-1 h-1 bg-orange-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                        </div>
                        <span className="text-[9px] font-bold uppercase tracking-widest text-[#94a3b8]">{typing.user?.name || "Someone"} is typing...</span>
                    </div>
                )}

                <div ref={messagesEndRef} />
            </div>

            {/* Input Footer */}
            <div className="p-4 bg-white/95 backdrop-blur-sm border-t border-gray-100 flex gap-3 items-center sticky bottom-0 shrink-0 z-30 pb-4 shadow-[0_-4px_20px_rgba(0,0,0,0.02)]">
                <div className="flex-1 relative">
                    <input
                        type="text"
                        value={inputText}
                        onChange={handleInputTyping}
                        onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                        placeholder="Type a message..."
                        className="w-full bg-[#f8f9fc] border border-transparent rounded-[18px] px-5 py-3.5 text-[14px] focus:outline-none focus:bg-white focus:border-orange-100 transition-all font-medium text-[#1e293b] placeholder:text-[#94a3b8] shadow-inner"
                    />
                </div>
                <button
                    onClick={handleSendMessage}
                    disabled={!inputText.trim()}
                    className="w-[48px] h-[48px] bg-[#f97316] rounded-[18px] text-white flex items-center justify-center shadow-lg shadow-orange-500/20 hover:bg-[#ea580c] transition-all hover:scale-105 active:scale-95 disabled:opacity-50 disabled:scale-100 disabled:shadow-none"
                    aria-label="Send message"
                >
                    <Send size={20} className="ml-0.5" />
                </button>
            </div>
        </div>
    );
}

export default ChatWindow;
