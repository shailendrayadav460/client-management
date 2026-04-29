import React from 'react';
import { cn } from '../../utils/cn';

const Button = ({
    children,
    variant = 'primary',
    className,
    icon: Icon,
    ...props
}) => {
    const variants = {
        primary: 'bg-primary-500 hover:bg-primary-600 text-white shadow-lg shadow-primary-500/30',
        secondary: 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 shadow-sm',
        ghost: 'bg-transparent text-primary-500 hover:bg-primary-50',
        outline: 'border-2 border-primary-500 text-primary-500 hover:bg-primary-50'
    };

    return (
        <button
            className={cn(
                'relative flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3.5 text-base font-semibold transition-all duration-200 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none',
                variants[variant],
                className
            )}
            {...props}
        >
            {Icon && <Icon className="h-5 w-5" />}
            {children}
        </button>
    );
};

export { Button };
export default Button;

