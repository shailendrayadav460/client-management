import React from 'react';
import { cn } from '../../utils/cn';

const Input = ({
    label,
    icon: Icon,
    rightIcon: RightIcon,
    onRightIconClick,
    className,
    containerClassName,
    isVoiceActive,
    ...props
}) => {
    return (
        <div className={cn("space-y-1.5", containerClassName)}>
            {label && (
                <label className="text-sm font-medium text-gray-700 ml-1">
                    {label}
                </label>
            )}
            <div className="relative group">
                {Icon && (
                    <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary-500 transition-colors">
                        <Icon className="h-5 w-5" />
                    </div>
                )}
                <input
                    className={cn(
                        "w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3.5 text-gray-900 transition-all placeholder:text-gray-400 focus:border-primary-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-primary-500/10",
                        Icon && "pl-11",
                        RightIcon && "pr-12",
                        isVoiceActive && "border-primary-500 ring-4 ring-primary-500/10 bg-primary-50/10",
                        className
                    )}
                    {...props}
                />
                {RightIcon && (
                    <button
                        type="button"
                        onClick={onRightIconClick}
                        className={cn(
                            "absolute right-3.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-gray-400 hover:text-primary-500 hover:bg-primary-50 transition-all",
                            isVoiceActive && "text-primary-500 bg-primary-50 animate-pulse"
                        )}
                    >
                        <RightIcon className="h-5 w-5" />
                    </button>
                )}
            </div>
        </div>
    );
};

export { Input };
export default Input;

