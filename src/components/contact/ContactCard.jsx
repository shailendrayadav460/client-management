import React from 'react';
import { Phone, Video, MessageSquare, User } from 'lucide-react';
import { Card } from '../ui/Card';
import { cn } from '../../utils/cn';

export function ContactCard({ name, role, avatarUrl, onAction }) {
    return (
        <Card className="flex flex-col items-center p-4 pt-5 text-center border-0 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_25px_rgb(0,0,0,0.06)] bg-white/80 backdrop-blur-sm overflow-visible transition-all duration-300">
            {/* Avatar Section */}
            <div className="relative mb-2">
                <div className="w-14 h-14 rounded-full bg-white flex items-center justify-center ring-4 ring-white shadow-lg shadow-gray-200/50 overflow-hidden text-gray-300 select-none mx-auto">
                    {avatarUrl ? (
                        <img src={avatarUrl} alt={name} className="w-full h-full object-cover" />
                    ) : (
                        <User size={28} />
                    )}
                </div>
                {/* Online Status Indicator */}
                <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 rounded-full border-[2px] border-white shadow-sm" />
            </div>

            {/* Info Section */}
            <h3 className="text-[15px] font-bold text-gray-900 leading-tight mb-1">{name}</h3>
            <span className={cn(
                "text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-md mb-4 inline-block",
                role === 'Life Navigator' ? "bg-purple-50 text-purple-600/90" : "bg-blue-50 text-blue-600/90"
            )}>
                {role}
            </span>

            {/* Actions Grid */}
            <div className="grid grid-cols-3 gap-2 w-full border-t border-gray-100/50 pt-3 mt-auto">
                <ActionButton
                    icon={Phone}
                    label="Call"
                    colorClass="text-gray-500 hover:bg-green-50 hover:text-green-600"
                    onClick={() => onAction('call')}
                />
                <ActionButton
                    icon={Video}
                    label="Video"
                    colorClass="text-gray-500 hover:bg-blue-50 hover:text-blue-600"
                    onClick={() => onAction('video')}
                />
                <ActionButton
                    icon={MessageSquare}
                    label="Chat"
                    colorClass="text-gray-500 hover:bg-orange-50 hover:text-orange-600"
                    onClick={() => onAction('message')}
                />
            </div>
        </Card>
    );
}

function ActionButton({ icon: Icon, label, colorClass, onClick }) {
    return (
        <button
            onClick={onClick}
            className={cn(
                "flex flex-col items-center justify-center gap-1 py-1.5 px-1 rounded-xl transition-all duration-200 group active:scale-95",
                colorClass
            )}
        >
            <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center transition-colors group-hover:bg-white group-hover:shadow-sm">
                <Icon size={14} strokeWidth={2.5} />
            </div>
            <span className="text-[9px] font-bold opacity-80">{label}</span>
        </button>
    );
}

export default ContactCard;
