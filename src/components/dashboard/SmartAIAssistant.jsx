import React, { useState, useEffect } from 'react';
import { Sparkles, Clock, FileText, Calendar, X } from 'lucide-react';
import { Card } from '../ui/Card';
import { cn } from '../../utils/cn';

export function SmartAIAssistant() {
    const [activeSuggestion, setActiveSuggestion] = useState(0);
    const [isTyping, setIsTyping] = useState(true);

    const suggestions = [
        {
            id: 1,
            type: 'health',
            icon: Clock,
            title: "Medicine Time",
            message: "Good morning! Your blood pressure medicine is due in 15 minutes.",
            action: "Mark Taken",
            color: "text-white",
            bg: "bg-white/20"
        },
        {
            id: 2,
            type: 'activity',
            icon: Sparkles,
            title: "Evening Walk",
            message: "You planned a 20-minute walk at 6:30 PM. Weather is perfect.",
            action: "I'm Going",
            color: "text-white",
            bg: "bg-white/20"
        },
        {
            id: 3,
            type: 'work',
            icon: Calendar,
            title: "Schedule Conflict",
            message: "You have 3 meetings overlapping today. Want me to reschedule them?",
            action: "Fix Schedule",
            color: "text-white",
            bg: "bg-white/20"
        },
        {
            id: 4,
            type: 'doc',
            icon: FileText,
            title: "Document Analysis",
            message: "I processed the PDF you uploaded. It contains a contract signature request.",
            action: "Read Summary",
            color: "text-white",
            bg: "bg-white/20"
        }
    ];

    useEffect(() => {
        const timer = setTimeout(() => setIsTyping(false), 1500);
        return () => clearTimeout(timer);
    }, []);

    const handleAction = (action) => {
        console.log(`User clicked: ${action}`);
        setIsTyping(true);
        setTimeout(() => {
            setActiveSuggestion((prev) => (prev + 1) % suggestions.length);
            setIsTyping(false);
        }, 1200);
    };

    const current = suggestions[activeSuggestion];
    const Icon = current.icon;

    return (
        // Vibrant Brand Gradient - Colorful, Attractive, Not Dark
        <Card className="w-full overflow-hidden border-0 shadow-xl shadow-orange-500/20 bg-gradient-to-r from-orange-500 to-rose-500 text-white relative group ring-1 ring-white/20">

            {/* Header - Compact */}
            <div className="px-4 py-3 border-b border-white/10 flex justify-between items-center bg-white/10 backdrop-blur-md">
                <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-lg bg-white/20 flex items-center justify-center shadow-inner">
                        <Sparkles size={12} className="text-white" />
                    </div>
                    <span className="text-[11px] font-bold text-white tracking-tight text-shadow-sm">AI Assistant</span>
                </div>
                {/* Typing Indicator / Status */}
                {isTyping ? (
                    <span className="text-[10px] font-medium text-white/90 animate-pulse flex items-center gap-1">
                        <span className="w-1 h-1 bg-white rounded-full" /> Thinking...
                    </span>
                ) : (
                    <span className="text-[9px] font-bold text-white/80 uppercase tracking-wider">Active</span>
                )}
            </div>

            {/* Content Area - Compact */}
            <div className="p-4 min-h-[100px] flex flex-col justify-center relative z-10 transition-all">

                {isTyping ? (
                    <div className="space-y-2 animate-pulse opacity-60">
                        <div className="h-2 bg-white/30 rounded w-3/4" />
                        <div className="h-2 bg-white/30 rounded w-1/2" />
                    </div>
                ) : (
                    <div className="animate-in fade-in slide-in-from-bottom-1 duration-500">
                        <div className="flex gap-3 items-start">
                            {/* Icon Box */}
                            <div className={cn("w-8 h-8 rounded-xl flex items-center justify-center shrink-0 shadow-lg mt-0.5 backdrop-blur-sm border border-white/10", current.bg, current.color)}>
                                <Icon size={14} strokeWidth={2.5} />
                            </div>

                            {/* Text Content */}
                            <div className="flex-1 space-y-0.5">
                                <h4 className={cn("text-[10px] font-bold uppercase tracking-wide text-white/90")}>{current.title}</h4>
                                <p className="text-white text-[11px] font-medium leading-relaxed tracking-wide drop-shadow-sm">
                                    {current.message}
                                </p>

                                {/* Inline Actions - More Compact */}
                                <div className="flex items-center gap-2 pt-2">
                                    <button
                                        onClick={() => handleAction(current.action)}
                                        className="px-3 py-1.5 rounded-lg text-[10px] font-bold bg-white text-rose-600 shadow-lg shadow-black/10 hover:bg-white/90 transition-all active:scale-95"
                                    >
                                        {current.action}
                                    </button>
                                    <button
                                        onClick={() => handleAction('dismiss')}
                                        className="text-[10px] text-white/70 hover:text-white px-2 py-1 transition-colors"
                                    >
                                        Dismiss
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Soft Glow Effects */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl pointer-events-none mix-blend-overlay" />
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-rose-600/20 rounded-full -ml-12 -mb-12 blur-xl pointer-events-none mix-blend-overlay" />
        </Card>
    );
}
