import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useParams, useNavigate } from 'react-router-dom';
import { ChatList } from '../components/chat/ChatList';
import { ChatWindow } from '../components/chat/ChatWindow';
import { selectMappedUsers, fetchUserProfile } from '../store/slices/userSlice';
import { selectChatData, fetchChats } from '../store/slices/chatSlice';

export function Chat() {
    const { id: urlId } = useParams();
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const mappedUsers = useSelector(selectMappedUsers);
    const chats = useSelector(selectChatData);

    const [selectedChat, setSelectedChat] = useState(null);

    useEffect(() => {
        if (!mappedUsers.length) {
            dispatch(fetchUserProfile());
        }
        if (!chats.length) {
            dispatch(fetchChats());
        }
    }, [dispatch, mappedUsers.length, chats.length]);

    useEffect(() => {
        if (urlId && chats.length > 0) {
            try {
                const decodedId = window.atob(urlId);

                // 1. Try matching by chat group ID (navigating from ChatList)
                let chat = chats.find(c => String(c.id) === String(decodedId));

                // 2. Fallback: match by a user ID inside the chat (navigating from Call/Home pages)
                if (!chat) {
                    chat = chats.find(c =>
                        Array.isArray(c.users) &&
                        c.users.some(u => String(u.id) === String(decodedId))
                    );
                }

                if (chat) {
                    setSelectedChat(chat);
                } else {
                    // No matching chat found — stay on the list
                    setSelectedChat(null);
                }
            } catch (e) {
                console.error('Failed to decode chat ID', e);
                setSelectedChat(null);
            }
        } else {
            setSelectedChat(null);
        }
    }, [urlId, chats]);

    const handleSelectOption = (chatId) => {
        if (!chatId) return;
        const encodedId = window.btoa(String(chatId));
        navigate(`/chat/${encodedId}`);
    };

    const handleBack = () => {
        navigate('/chat');
    };

    return (
        <div className="h-[calc(100dvh-96px)] bg-white overflow-hidden w-full relative">
            {!selectedChat ? (
                <div className="h-full w-full">
                    <ChatList
                        chats={chats}
                        onSelectOption={handleSelectOption}
                    />
                </div>
            ) : (
                <div className="h-full w-full animate-in slide-in-from-right duration-300">
                    <ChatWindow
                        chat={selectedChat}
                        onBack={handleBack}
                    />
                </div>
            )}
        </div>
    );
}

export default Chat;
