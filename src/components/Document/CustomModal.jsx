import React from 'react';
import { X } from 'lucide-react';

/**
 * CustomModal - A reusable modal component that lives outside any parent component's scope.
 * This prevents React from unmounting/remounting the modal on every parent re-render,
 * which was causing the "single character typing" bug.
 *
 * Props:
 *  - isOpen: boolean  → controls visibility
 *  - onClose: func    → called on backdrop click or X button
 *  - title: string    → header text
 *  - children: node   → form content
 */
const CustomModal = ({ isOpen, onClose, title, children }) => {
    if (!isOpen) return null;

    return (
        <div
            style={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}
        >
            {/* Backdrop */}
            <div
                onClick={onClose}
                style={{
                    position: 'absolute',
                    inset: 0,
                    backgroundColor: 'rgba(15, 23, 42, 0.65)',
                    backdropFilter: 'blur(8px)',
                    WebkitBackdropFilter: 'blur(8px)',
                }}
            />

            {/* Modal Panel */}
            <div
                style={{
                    position: 'relative',
                    backgroundColor: '#ffffff',
                    borderRadius: '1.5rem',
                    boxShadow: '0 25px 60px -10px rgba(0,0,0,0.25), 0 0 0 1px rgba(0,0,0,0.05)',
                    width: '100%',
                    maxWidth: '32rem',
                    maxHeight: '90vh',
                    overflowY: 'auto',
                    zIndex: 1,
                }}
            >
                {/* Header */}
                <div
                    style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '1.5rem 2rem',
                        borderBottom: '1px solid #f1f5f9',
                        background: 'linear-gradient(to bottom, #f8fafc, #ffffff)',
                    }}
                >
                    <h3
                        style={{
                            fontSize: '1.2rem',
                            fontWeight: 700,
                            background: 'linear-gradient(to right, #1e293b, #475569)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                            margin: 0,
                        }}
                    >
                        {title}
                    </h3>
                    <button
                        type="button"
                        onClick={onClose}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: '2rem',
                            height: '2rem',
                            borderRadius: '9999px',
                            border: '1px solid transparent',
                            background: 'transparent',
                            color: '#94a3b8',
                            cursor: 'pointer',
                            transition: 'all 0.15s',
                        }}
                        onMouseEnter={e => { e.currentTarget.style.backgroundColor = '#fef2f2'; e.currentTarget.style.color = '#ef4444'; e.currentTarget.style.borderColor = '#fecaca'; }}
                        onMouseLeave={e => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = '#94a3b8'; e.currentTarget.style.borderColor = 'transparent'; }}
                    >
                        <X size={18} />
                    </button>
                </div>

                {/* Body */}
                <div style={{ padding: '2rem' }}>
                    {children}
                </div>
            </div>
        </div>
    );
};

export default CustomModal;
