import React, { useState, useEffect, useCallback } from 'react';
import { CheckCircle2, XCircle, X } from 'lucide-react';
import { cn } from '../../utils/cn';

// ─── Single Toast Item ─────────────────────────────────────────────────────────

function ToastItem({ toast, onRemove }) {
    useEffect(() => {
        const timer = setTimeout(() => onRemove(toast.id), toast.duration || 3500);
        return () => clearTimeout(timer);
    }, [toast, onRemove]);

    const isSuccess = toast.type === 'success';

    return (
        <div
            className={cn(
                'flex items-start gap-3 w-80 rounded-2xl p-4 shadow-xl border backdrop-blur-sm',
                'animate-in slide-in-from-bottom-4 fade-in duration-300',
                isSuccess
                    ? 'bg-green-50 border-green-200 text-green-900'
                    : 'bg-red-50 border-red-200 text-red-900'
            )}
        >
            {/* Icon */}
            <div className="shrink-0 mt-0.5">
                {isSuccess
                    ? <CheckCircle2 size={18} className="text-green-500" />
                    : <XCircle size={18} className="text-red-500" />
                }
            </div>

            {/* Message */}
            <p className="flex-1 text-sm font-semibold leading-snug">{toast.message}</p>

            {/* Close */}
            <button
                onClick={() => onRemove(toast.id)}
                className="shrink-0 p-0.5 rounded-full hover:bg-black/10 transition-colors"
                aria-label="Dismiss"
            >
                <X size={14} />
            </button>
        </div>
    );
}

// ─── Toast Container ───────────────────────────────────────────────────────────

export function ToastContainer({ toasts, onRemove }) {
    if (!toasts.length) return null;

    return (
        <div className="fixed bottom-28 left-1/2 -translate-x-1/2 z-[9999] flex flex-col gap-2 items-center pointer-events-none">
            {toasts.map((t) => (
                <div key={t.id} className="pointer-events-auto">
                    <ToastItem toast={t} onRemove={onRemove} />
                </div>
            ))}
        </div>
    );
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useToast() {
    const [toasts, setToasts] = useState([]);

    const addToast = useCallback((message, type = 'success', duration = 3500) => {
        const id = `toast-${Date.now()}-${Math.random()}`;
        setToasts((prev) => [...prev, { id, message, type, duration }]);
    }, []);

    const removeToast = useCallback((id) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);

    const toast = {
        success: (msg) => addToast(msg, 'success'),
        error: (msg) => addToast(msg, 'error'),
    };

    return { toasts, removeToast, toast };
}

export default ToastContainer;
