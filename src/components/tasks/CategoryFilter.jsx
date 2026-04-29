import React from 'react';
import { Briefcase, User, Heart, Wallet, Target, LayoutGrid } from 'lucide-react';
import { cn } from '../../utils/cn';

const categories = [
    { id: 'All', label: 'All', icon: LayoutGrid },
    { id: 'Business', label: 'Business', icon: Briefcase },
    { id: 'Personal', label: 'Personal', icon: User },
    { id: 'Health', label: 'Health', icon: Heart },
    { id: 'Finance', label: 'Finance', icon: Wallet },
    { id: 'Goals', label: 'Goals', icon: Target },
];

export function CategoryFilter({ activeCategory, onSelectCategory }) {
    return (
        <div className="flex gap-2 overflow-x-auto pb-2 pt-2 scrollbar-hide">
            {categories.map((cat) => {
                const isActive = activeCategory === cat.id;
                const Icon = cat.icon;

                return (
                    <button
                        key={cat.id}
                        onClick={() => onSelectCategory(cat.id)}
                        className={cn(
                            "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold transition-all duration-300 whitespace-nowrap",
                            isActive
                                ? "bg-gray-900 text-white shadow-md shadow-gray-900/20"
                                : "bg-gray-100/50 text-gray-500 hover:bg-gray-100"
                        )}
                    >
                        <Icon size={12} className={cn(isActive ? "text-orange-400" : "text-gray-400")} />
                        {cat.label}
                    </button>
                );
            })}
        </div>
    );
}

export default CategoryFilter;
