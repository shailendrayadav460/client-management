import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Users, Phone } from 'lucide-react';
import { clsx } from 'clsx';
import { useSelector } from 'react-redux';
import { selectChatLoading } from '../../store/slices/chatSlice';

export function ChatList({ chats, onSelectOption }) {
    const navigate = useNavigate();
    const isLoading = useSelector(selectChatLoading);

    return (
        <div className="flex flex-col h-full bg-white border-r border-gray-100">
            {/* Header */}
            <div className="p-6 border-b border-gray-50 bg-white sticky top-0 z-10">
                <div className="flex items-center gap-2 mb-1">
                    <button
                        onClick={() => navigate('/')}
                        className="p-1 -ml-1 text-[#94a3b8] hover:text-[#1e293b] transition-colors group"
                        aria-label="Back to home"
                    >
                        <ChevronLeft size={24} className="group-hover:-translate-x-0.5 transition-transform" />
                    </button>
                    <h1 className="text-[20px] font-bold text-[#1e293b] tracking-tight">Messages</h1>
                </div>
                <p className="text-[10px] text-[#94a3b8] font-bold uppercase tracking-widest ml-11">Chat Options</p>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto px-3 py-4 space-y-2 relative">
                {isLoading && chats.length === 0 ? (
                    <div className="absolute inset-0 flex items-center justify-center bg-white/50 backdrop-blur-sm z-20">
                        <div className="flex flex-col items-center gap-3">
                            <div className="w-8 h-8 rounded-full animate-spin border-4 border-orange-100 border-t-orange-500"></div>
                            <span className="text-[10px] font-bold uppercase tracking-wider text-orange-600">Loading Chats...</span>
                        </div>
                    </div>
                ) : chats.map((chat) => {
                    const isGroup = chat.users.length > 1;
                    const displayName = isGroup ? "Life Navigator - Professional" : chat.users[0]?.name || "Unknown";
                    const displayAvatar = isGroup ? "https://live.avertisystems.com/assets/img/group.png" : chat.users[0]?.avatar;

                    return (
                        <div
                            key={chat.id}
                            onClick={() => onSelectOption(chat.id)}
                            className={clsx(
                                "p-4 rounded-[22px] flex items-center gap-4 transition-all cursor-pointer group relative overflow-hidden",
                                "bg-white border border-gray-100 shadow-sm hover:shadow-md hover:border-orange-100"
                            )}
                        >
                            <div className="relative">
                                <div className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 overflow-hidden bg-orange-50 border border-orange-100 text-orange-600">
                                    {displayAvatar ? (
                                        <img src={displayAvatar} alt={displayName} className="w-full h-full object-cover" />
                                    ) : (
                                        <Users size={24} />
                                    )}
                                </div>
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-[12px] text-[#94a3b8] font-medium tracking-wide">
                                    {isGroup ? "Group Chat" : "Talk to your"}
                                </p>
                                <h4 className="text-[16px] font-bold text-[#1e293b] truncate transition-colors group-hover:text-orange-600">
                                    {displayName}
                                </h4>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

export default ChatList;

