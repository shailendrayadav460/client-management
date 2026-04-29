import React from 'react';
import { Home, Phone, Calendar, Wallet, User as UserIcon } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { clsx } from 'clsx';

export function BottomNav() {
    const tabs = [
        { path: '/', icon: Home, label: 'Home' },
        { path: '/call', icon: Phone, label: 'Call' },
        { path: '/calendar', icon: Calendar, label: 'Calendar' },
        { path: '/finance', icon: Wallet, label: 'Finance' },
        { path: '/profile', icon: UserIcon, label: 'Profile' }
    ];

    return (
        <div className="fixed bottom-0 left-0 right-0 max-w-[375px] mx-auto bg-white border-t border-gray-100/50 px-2 py-2 pb-5 flex justify-around items-center z-50 shadow-[0_-5px_20px_rgba(0,0,0,0.02)] backdrop-blur-xl bg-white/90">
            {tabs.map((tab) => (
                <NavLink
                    key={tab.path}
                    to={tab.path}
                    className={({ isActive }) => clsx(
                        "flex flex-col items-center gap-1 p-3 rounded-2xl transition-all duration-300",
                        isActive ? "text-orange-500 bg-orange-50 shadow-inner scale-110" : "text-gray-400 hover:text-gray-600 hover:bg-gray-50"
                    )}
                >
                    <tab.icon size={24} className="stroke-[2.5]" />
                    {/* Optional: Add label if needed, currently just icons in original but structure had label */}
                </NavLink>
            ))}
        </div>
    );
}
