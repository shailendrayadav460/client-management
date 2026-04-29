import React, { useState } from 'react';
import { Mic, Check } from 'lucide-react';
import Card from '../ui/Card';
import Button from '../ui/Button';

const VoiceSetupScreen = ({ onFinish, onSkip }) => {
    const [state, setState] = useState('idle'); // 'idle' | 'recording' | 'success'

    const handleRecord = () => {
        setState('recording');
        setTimeout(() => {
            setState('success');
        }, 3000);
    };

    return (
        <Card className="w-full max-w-sm p-8 text-center space-y-6 animate-in zoom-in duration-300">
            <div className="space-y-2">
                <h2 className="text-2xl font-bold text-gray-900">Enable Voice Login?</h2>
                <p className="text-gray-500 text-sm">
                    Log in instantly next time without typing.
                </p>
            </div>

            <div className="py-8 flex justify-center">
                {state === 'idle' && (
                    <button
                        onClick={handleRecord}
                        className="w-24 h-24 rounded-full bg-primary-50 text-primary-500 flex items-center justify-center hover:bg-primary-100 hover:scale-110 transition-all duration-300 shadow-lg shadow-primary-500/20"
                    >
                        <Mic className="h-10 w-10" />
                    </button>
                )}

                {state === 'recording' && (
                    <div className="w-24 h-24 rounded-full bg-primary-500 text-white flex items-center justify-center animate-pulse shadow-xl shadow-primary-500/40 relative">
                        <Mic className="h-10 w-10 relative z-10" />
                        <div className="absolute inset-0 rounded-full border-4 border-primary-200 animate-[ping_1.5s_ease-in-out_infinite]" />
                        <div className="absolute inset-[-12px] rounded-full border-2 border-primary-100 animate-[ping_2s_ease-in-out_infinite]" />
                    </div>
                )}

                {state === 'success' && (
                    <div className="w-24 h-24 rounded-full bg-green-500 text-white flex items-center justify-center animate-in zoom-in duration-300 shadow-xl shadow-green-500/40">
                        <Check className="h-10 w-10" />
                    </div>
                )}
            </div>

            <div className="h-6">
                {state === 'recording' && <span className="text-primary-600 font-medium animate-pulse">Listening to your voice...</span>}
                {state === 'success' && <span className="text-green-600 font-medium">Voice print created!</span>}
                {state === 'idle' && <span className="text-gray-400 text-sm">Tap mic to start</span>}
            </div>

            <div className="space-y-3 pt-4">
                {state === 'success' ? (
                    <Button variant="primary" onClick={onFinish} className="w-full">
                        All Done
                    </Button>
                ) : (
                    <Button
                        variant="primary"
                        onClick={handleRecord} // Fallback if they click the button instead of big mic
                        disabled={state === 'recording'}
                        className="w-full"
                    >
                        Record Voice
                    </Button>
                )}

                {state !== 'success' && (
                    <Button variant="ghost" onClick={onSkip} className="w-full text-sm">
                        Skip for now
                    </Button>
                )}
            </div>
        </Card>
    );
};

export default VoiceSetupScreen;
