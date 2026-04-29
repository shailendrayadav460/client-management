import React, { useState, useEffect } from 'react';
import { Mic, Lock, ShieldCheck } from 'lucide-react';
import Card from '../ui/Card';
import Button from '../ui/Button';

const VoiceLoginScreen = ({ onLoginSuccess, onManualFallback }) => {
    // 'listening' | 'verifying' | 'success' | 'failed'
    const [status, setStatus] = useState('listening');

    useEffect(() => {
        // Simulate flow
        if (status === 'listening') {
            const timer = setTimeout(() => setStatus('verifying'), 2500);
            return () => clearTimeout(timer);
        }
        if (status === 'verifying') {
            const timer = setTimeout(() => setStatus('success'), 1500);
            return () => clearTimeout(timer);
        }
        if (status === 'success') {
            const timer = setTimeout(onLoginSuccess, 1000);
            return () => clearTimeout(timer);
        }
    }, [status, onLoginSuccess]);

    return (
        <Card className="w-full max-w-sm p-8 text-center space-y-8 animate-in fade-in duration-500">
            <div className="space-y-2">
                <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Welcome Back</h1>
                <p className="text-gray-500">Speak to log in instantly</p>
            </div>

            <div className="flex justify-center py-6">
                <div className="relative">
                    {/* Ripple effects */}
                    {(status === 'listening' || status === 'verifying') && (
                        <>
                            <div className="absolute inset-0 bg-primary-500/20 rounded-full animate-ping" />
                            <div className="absolute inset-[-15px] bg-primary-500/10 rounded-full animate-[ping_2s_infinite]" />
                        </>
                    )}

                    <div className={`
             relative w-28 h-28 rounded-full flex items-center justify-center transition-all duration-500
             ${status === 'success' ? 'bg-green-500 shadow-green-500/50' : 'bg-gradient-to-br from-primary-400 to-primary-600 shadow-primary-500/50'}
             shadow-2xl
           `}>
                        {status === 'success' ? (
                            <ShieldCheck className="h-12 w-12 text-white animate-in zoom-in spin-in-12" />
                        ) : (
                            <Mic className="h-12 w-12 text-white" />
                        )}
                    </div>
                </div>
            </div>

            <div className="h-8">
                {status === 'listening' && (
                    <div className="flex items-center justify-center gap-1">
                        <span className="w-1 h-1 bg-primary-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
                        <span className="w-1 h-1 bg-primary-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
                        <span className="w-1 h-1 bg-primary-500 rounded-full animate-bounce" />
                        <span className="ml-2 font-medium text-primary-600">Listening...</span>
                    </div>
                )}
                {status === 'verifying' && (
                    <span className="text-gray-600 font-medium animate-pulse">Matching voice print...</span>
                )}
                {status === 'success' && (
                    <span className="text-green-600 font-bold">Identity Verified</span>
                )}
            </div>

            <Button variant="ghost" onClick={onManualFallback} className="w-full text-gray-400 hover:text-gray-600">
                Use manual login instead
            </Button>
        </Card>
    );
};

export default VoiceLoginScreen;
