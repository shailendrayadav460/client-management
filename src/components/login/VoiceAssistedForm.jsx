import React, { useState, useEffect } from 'react';
import { Mail, Lock, Mic, ArrowRight } from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

const VoiceAssistedForm = ({ onLogin, onBack }) => {
    const [activeField, setActiveField] = useState(null); // 'email' | 'password' | null
    const [listening, setListening] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    // Simulate voice input filling
    useEffect(() => {
        let timeout;
        if (listening && activeField) {
            // Mock typing effect after 1s
            timeout = setTimeout(() => {
                if (activeField === 'email') setEmail('john.doe@example.com');
                if (activeField === 'password') setPassword('secret123');
                setListening(false);
                setActiveField(null);
            }, 2000);
        }
        return () => clearTimeout(timeout);
    }, [listening, activeField]);

    const handleMicClick = (field) => {
        setActiveField(field);
        setListening(true);
        // Clear field to show "listening" state clearly
        if (field === 'email') setEmail('');
        if (field === 'password') setPassword('');
    };

    const handleLogin = (e) => {
        e.preventDefault();
        onLogin();
    };

    return (
        <Card className="w-full max-w-sm p-8 space-y-6 animate-in slide-in-from-right-8 duration-500 relative overflow-hidden shadow-2xl shadow-orange-500/10">
            {/* Listening Overlay Indicator */}
            {listening && (
                <div className="absolute inset-0 bg-white/95 backdrop-blur-md z-20 flex flex-col items-center justify-center text-center p-6 animate-in fade-in duration-300">
                    <div className="relative">
                        <div className="absolute inset-0 bg-primary-500/20 rounded-full animate-ping" />
                        <div className="p-6 bg-primary-100 rounded-full mb-6 animate-pulse relative z-10">
                            <Mic className="h-10 w-10 text-primary-600" />
                        </div>
                    </div>

                    <h3 className="text-xl font-bold text-gray-900 mb-2">Listening...</h3>
                    <p className="text-gray-500 text-sm max-w-[200px]">
                        Speak your {activeField} clearly into the microphone
                    </p>
                    <button
                        onClick={() => setListening(false)}
                        className="mt-12 px-6 py-2 bg-gray-100 rounded-full text-sm text-gray-600 font-medium hover:bg-gray-200 transition-colors"
                    >
                        Cancel
                    </button>
                </div>
            )}

            <div className="text-center space-y-2">
                <div className="inline-flex items-center justify-center p-3 bg-primary-50 rounded-2xl mb-2 text-primary-500">
                    <Mic className="h-6 w-6" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 tracking-tight">
                    Voice Login
                </h2>
                <p className="text-sm text-gray-500">
                    Tap and speak your details
                </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
                <div className="relative">
                    <Input
                        label="Email Address"
                        icon={Mail}
                        rightIcon={Mic}
                        onRightIconClick={() => handleMicClick('email')}
                        isVoiceActive={activeField === 'email'}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder={activeField === 'email' ? "Listening..." : "name@example.com"}
                        readOnly={activeField === 'email'}
                    />
                </div>

                <div className="relative">
                    <Input
                        label="Password"
                        icon={Lock}
                        type="password"
                        rightIcon={Mic}
                        onRightIconClick={() => handleMicClick('password')}
                        isVoiceActive={activeField === 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={activeField === 'password' ? "Listening..." : "••••••••"}
                        readOnly={activeField === 'password'}
                    />
                </div>

                <Button
                    type="submit"
                    variant="primary"
                    className="w-full h-14 text-lg mt-4 shadow-primary-500/25"
                    icon={ArrowRight}
                >
                    Continue with Voice
                </Button>
            </form>

            <button
                onClick={onBack}
                className="w-full text-center text-sm text-gray-400 hover:text-gray-900 transition-colors pt-4"
            >
                Cancel
            </button>
        </Card>
    );
};

export { VoiceAssistedForm };
export default VoiceAssistedForm;
