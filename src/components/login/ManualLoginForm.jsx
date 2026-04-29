import React, { useState, useEffect, useRef } from 'react';
import { Mail, Lock, Eye, EyeOff, CheckSquare, Sparkles, ArrowRight, AlertCircle, Mic, MicOff } from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { cn } from '../../utils/cn';
import { useAuth } from '../../hooks/useAuth';

const ManualLoginForm = () => {
    const { login } = useAuth();
    const [method, setMethod] = useState('email'); // 'email' or 'voice'

    // Form States
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const [showPassword, setShowPassword] = useState(false);
    const [keepSignedIn, setKeepSignedIn] = useState(true);
    const [isLoading, setIsLoading] = useState(false);
    const [formError, setFormError] = useState(null);

    // Voice States
    const [isListening, setIsListening] = useState(false);
    const [listeningField, setListeningField] = useState(null); // 'email' | 'password' for UI
    const listeningFieldRef = useRef(null); // For access inside closure
    const [recognition, setRecognition] = useState(null);

    useEffect(() => {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            const recognitionInstance = new SpeechRecognition();
            recognitionInstance.continuous = false;
            recognitionInstance.interimResults = false;
            recognitionInstance.lang = 'en-US';

            recognitionInstance.onresult = (event) => {
                const transcript = event.results[0][0].transcript;
                const currentField = listeningFieldRef.current;

                if (currentField === 'email') {
                    // Remove spaces for email
                    setEmail(transcript.replace(/\s+/g, '').toLowerCase());
                } else if (currentField === 'password') {
                    setPassword(transcript);
                }
                // No need to stop recognition here, onend will handle cleanup
            };

            recognitionInstance.onerror = (event) => {
                console.error("Speech recognition error", event.error);
                setIsListening(false);
                setListeningField(null);
                listeningFieldRef.current = null;
                if (event.error === 'not-allowed') {
                    setFormError("Microphone access blocked. Please allow permissions.");
                } else if (event.error === 'no-speech') {
                    // Ignore or show subtle hint
                } else {
                    setFormError("Voice input error: " + event.error);
                }
            };

            recognitionInstance.onend = () => {
                setIsListening(false);
                setListeningField(null);
                listeningFieldRef.current = null;
            };

            setRecognition(recognitionInstance);
        } else {
            setFormError("Voice input is not supported in this browser.");
        }
    }, []);

    const startListening = (field) => {
        if (!recognition) {
            setFormError("Voice recognition not initialized.");
            return;
        }

        if (isListening) {
            recognition.stop();
            return;
        }

        setFormError(null); // Clear previous errors
        listeningFieldRef.current = field;
        setListeningField(field);
        setIsListening(true);
        try {
            recognition.start();
        } catch (err) {
            console.error("Failed to start recognition", err);
            setIsListening(false);
            setListeningField(null);
            listeningFieldRef.current = null;
            setFormError("Failed to start voice input. Please try again.");
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setFormError(null);

        const result = await login(email, password);
        if (!result.success) {
            setFormError(result.error);
        }
        setIsLoading(false);
    };

    return (
        <Card className="w-full max-w-[25rem] p-8 space-y-6 animate-in fade-in zoom-in duration-700 shadow-[0_40px_80px_-20px_rgba(0,0,0,0.3)] border-0 ring-1 ring-white/50 bg-white/80 backdrop-blur-3xl relative overflow-hidden rounded-[2rem]">

            {/* Decorative Background Elements */}
            <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-orange-400 via-rose-500 to-purple-500 shadow-[0_2px_15px_rgba(249,115,22,0.4)]" />
            <div className="absolute -top-24 -right-24 w-60 h-60 bg-gradient-to-br from-orange-300/30 to-rose-300/30 rounded-full blur-3xl animate-pulse" />
            <div className="absolute -bottom-24 -left-24 w-60 h-60 bg-gradient-to-tr from-blue-300/30 to-purple-300/30 rounded-full blur-3xl animate-pulse delay-700" />

            <div className="text-center space-y-4 relative z-10">
                {/* Logo Section */}
                <div className="relative inline-block group">
                    <div className="absolute inset-0 bg-gradient-to-tr from-orange-400/40 to-rose-400/40 rounded-[1.5rem] blur-xl group-hover:blur-2xl transition-all duration-500 opacity-60 group-hover:opacity-100" />
                    <div className="w-20 h-20 bg-white rounded-[1.5rem] flex items-center justify-center mx-auto shadow-[0_10px_30px_-10px_rgba(0,0,0,0.1)] border border-white/60 p-4 relative transform hover:scale-[1.05] hover:-translate-y-1 transition-all duration-500 ease-out">
                        <img
                            src="https://life.avertisystems.com/favicons/averti-favicon.png"
                            alt="Logo"
                            className="w-full h-full object-contain filter drop-shadow-sm group-hover:drop-shadow-md transition-all duration-500"
                            onError={(e) => { e.target.onerror = null; e.target.style.display = 'none'; e.target.parentNode.innerHTML = '<span class="text-3xl">✨</span>'; }}
                        />
                    </div>
                    <div className="absolute -top-1 -right-1 bg-white rounded-full p-1.5 shadow-lg border border-orange-100 animate-in zoom-in duration-500 delay-300">
                        <Sparkles className="w-3 h-3 text-orange-400 fill-orange-400" />
                    </div>
                </div>

                <div className="space-y-1">
                    <h2 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-br from-gray-900 via-gray-800 to-gray-600 tracking-tight">
                        Welcome Back
                    </h2>
                </div>
            </div>

            {/* Method Toggle */}
            <div className="bg-gray-100/60 p-1 rounded-xl flex relative overflow-hidden ring-1 ring-gray-900/5">
                <div
                    className={cn(
                        "absolute inset-y-1 w-[calc(50%-4px)] bg-white shadow-sm rounded-lg transition-all duration-300 ease-out",
                        method === 'email' ? "left-1" : "left-[calc(50%+2px)]"
                    )}
                />
                <button
                    type="button"
                    onClick={() => setMethod('email')}
                    className={cn(
                        "flex-1 relative z-10 py-2 text-sm font-bold transition-colors duration-300 flex items-center justify-center gap-2 rounded-lg",
                        method === 'email' ? "text-gray-900" : "text-gray-500 hover:text-gray-700"
                    )}
                >
                    <Mail size={15} className={cn("transition-transform duration-300", method === 'email' ? "scale-110" : "scale-100")} />
                    Manual
                </button>
                <button
                    type="button"
                    onClick={() => setMethod('voice')}
                    className={cn(
                        "flex-1 relative z-10 py-2 text-sm font-bold transition-colors duration-300 flex items-center justify-center gap-2 rounded-lg",
                        method === 'voice' ? "text-gray-900" : "text-gray-500 hover:text-gray-700"
                    )}
                >
                    <Mic size={15} className={cn("transition-transform duration-300", method === 'voice' ? "scale-110" : "scale-100")} />
                    Voice
                </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-3 min-h-[120px]">
                    {formError && (
                        <div className="bg-red-50 border border-red-200 text-red-600 text-xs p-2.5 rounded-lg flex items-center gap-2 animate-in fade-in slide-in-from-top-2 font-medium">
                            <AlertCircle size={14} />
                            {formError}
                        </div>
                    )}

                    <div className="space-y-3 animate-in fade-in slide-in-from-bottom-2 duration-300">
                        <div className="relative group">
                            <Input
                                icon={Mail}
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="Email Address"
                                label="Email"
                                required
                                className="h-11 bg-gray-50/50 focus:bg-white transition-all border-gray-200 focus:border-orange-300 focus:ring-orange-100 placeholder:text-gray-400 pr-10 text-sm"
                                labelClassName="text-gray-600 font-bold text-[0.7rem] uppercase tracking-wider ml-1 mb-1"
                            />
                            {method === 'voice' && (
                                <button
                                    type="button"
                                    onClick={() => startListening('email')}
                                    className={cn(
                                        "absolute right-2 top-[30px] p-1.5 rounded-full transition-all duration-300 hover:bg-orange-100",
                                        listeningField === 'email' ? "bg-orange-500 text-white animate-pulse" : "text-gray-400 hover:text-orange-500"
                                    )}
                                >
                                    {listeningField === 'email' ? <MicOff size={14} /> : <Mic size={14} />}
                                </button>
                            )}
                        </div>

                        <div className="relative group">
                            <Input
                                icon={Lock}
                                type={showPassword ? "text" : "password"}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Password"
                                label="Password"
                                rightIcon={method === 'voice' ? null : (showPassword ? EyeOff : Eye)}
                                onRightIconClick={() => setShowPassword(!showPassword)}
                                required
                                className="h-11 bg-gray-50/50 focus:bg-white transition-all border-gray-200 focus:border-orange-300 focus:ring-orange-100 placeholder:text-gray-400 pr-10 text-sm"
                                labelClassName="text-gray-600 font-bold text-[0.7rem] uppercase tracking-wider ml-1 mb-1"
                            />
                            {method === 'voice' ? (
                                <button
                                    type="button"
                                    onClick={() => startListening('password')}
                                    className={cn(
                                        "absolute right-2 top-[30px] p-1.5 rounded-full transition-all duration-300 hover:bg-orange-100",
                                        listeningField === 'password' ? "bg-orange-500 text-white animate-pulse" : "text-gray-400 hover:text-orange-500"
                                    )}
                                >
                                    {listeningField === 'password' ? <MicOff size={14} /> : <Mic size={14} />}
                                </button>
                            ) : null}
                        </div>
                    </div>
                </div>

                <div className="flex items-center justify-between">
                    {/* Keep Me Signed In Logic */}
                    <div
                        className="flex items-center gap-2 cursor-pointer group select-none"
                        onClick={() => setKeepSignedIn(!keepSignedIn)}
                    >
                        <div className={cn(
                            "w-4 h-4 rounded-md flex items-center justify-center transition-all duration-200 border",
                            keepSignedIn ? "bg-orange-500 border-orange-500 text-white" : "bg-white border-gray-300 group-hover:border-orange-300"
                        )}>
                            {keepSignedIn && <CheckSquare size={10} strokeWidth={4} />}
                        </div>
                        <span className="text-xs font-semibold text-gray-500 group-hover:text-gray-700 transition-colors">
                            Keep me signed in
                        </span>
                    </div>

                    <a href="#" className="text-xs font-bold text-orange-500 hover:text-orange-600 hover:underline transition-colors decoration-2 underline-offset-2">
                        Forgot Password?
                    </a>
                </div>

                <Button
                    type="submit"
                    disabled={isLoading}
                    className="w-full h-12 text-[1rem] font-bold shadow-[0_10px_20px_-5px_rgba(249,115,22,0.3)] hover:shadow-[0_20px_30px_-5px_rgba(249,115,22,0.4)] hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 bg-gradient-to-r from-orange-500 to-rose-600 border-0 rounded-xl group relative overflow-hidden"
                >
                    <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay" />
                    <span className="relative z-10 flex items-center justify-center gap-2">
                        {isLoading ? 'Verifying...' : 'Sign In'}
                        {!isLoading && <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />}
                    </span>
                </Button>
            </form>

            <div className="text-center pt-1">
                <p className="text-xs text-gray-400 font-medium">
                    New here? <a href="#" className="text-gray-700 font-bold hover:text-orange-600 transition-colors hover:underline decoration-2 underline-offset-2">Create an account</a>
                </p>
            </div>
        </Card>
    );
};

export { ManualLoginForm };
export default ManualLoginForm;
