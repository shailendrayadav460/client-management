import React from 'react';
import { cn } from '../../utils/cn';

const Card = ({ children, className, ...props }) => {
    return (
        <div
            className={cn(
                "bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 overflow-hidden",
                className
            )}
            {...props}
        >
            {children}
        </div>
    );
};

export { Card };
export default Card;

