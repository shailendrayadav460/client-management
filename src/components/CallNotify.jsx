import React, { useEffect, useState } from 'react';
import { useSocket } from '../context/SocketContext';
import { Phone, PhoneOff, Video } from 'lucide-react';

const CallNotify = () => {
    const socket = useSocket();
    const [incomingCall, setIncomingCall] = useState(null);

    useEffect(() => {
        if (!socket) return;

        const handleCall = (data) => {
            setIncomingCall(data);
        };

        socket.on('call-room', handleCall);

        return () => {
            socket.off('call-room', handleCall);
        };
    }, [socket]);

    const handleAccept = () => {
        if (!incomingCall) return;

        const roomObj = incomingCall.room;
        const roomData = roomObj.split('_');
        const room = btoa('webcall_' + roomData[1]);

        const params = `scrollbars=no,resizable=no,status=no,location=no,toolbar=no,menubar=no,width=1000,height=700,left=100,top=100`;
        window.open(`/call/${roomObj}/?CALLER=${incomingCall.user?.id}`, 'video-call', params);

        setIncomingCall(null);
    };

    const handleDecline = () => {
        setIncomingCall(null);
    };

    if (!incomingCall) return null;

    return (
        <div className="fixed inset-0 z-[9999] flex items-start justify-center pt-24 pointer-events-none px-4">
            <div className="bg-white/95 backdrop-blur-md rounded-3xl shadow-2xl p-6 pointer-events-auto border border-orange-100 flex flex-col items-center animate-in slide-in-from-top-10 fade-in duration-300 w-full max-w-sm relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-orange-50 to-rose-50 opacity-50 z-0 pointer-events-none"></div>
                <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-orange-400 to-rose-400"></div>

                <div className="relative z-10 w-24 h-24 rounded-full p-1 bg-gradient-to-tr from-orange-400 to-rose-400 mb-4 animate-pulse shrink-0">
                    <img
                        src={incomingCall.user?.avatar || "https://live.avertisystems.com/assets/img/group.png"}
                        alt={incomingCall.user?.name}
                        className="w-full h-full rounded-full object-cover border-4 border-white shadow-inner"
                    />
                </div>

                <h3 className="relative z-10 text-xl font-bold text-gray-900 text-center">{incomingCall.user?.name || "Someone"}</h3>
                <p className="relative z-10 text-sm text-gray-500 mb-8 mt-1 font-medium tracking-wide">Incoming video call...</p>

                <div className="relative z-10 flex items-center justify-center gap-6 w-full px-2">
                    <button
                        onClick={handleDecline}
                        className="flex flex-col items-center gap-2 group transition-transform hover:scale-105 active:scale-95"
                    >
                        <div className="w-14 h-14 bg-red-100 text-red-600 rounded-full flex items-center justify-center group-hover:bg-red-500 group-hover:text-white transition-colors shadow-lg shadow-red-500/20">
                            <PhoneOff size={24} />
                        </div>
                        <span className="text-xs font-bold text-red-600 uppercase tracking-widest group-hover:text-red-700">Decline</span>
                    </button>

                    <button
                        onClick={handleAccept}
                        className="flex flex-col items-center gap-2 group transition-transform hover:scale-105 active:scale-95"
                    >
                        <div className="w-14 h-14 bg-green-500 text-white rounded-full flex items-center justify-center group-hover:bg-green-600 transition-colors shadow-lg shadow-green-500/30 animate-bounce cursor-pointer">
                            <Video size={24} />
                        </div>
                        <span className="text-xs font-bold text-green-600 uppercase tracking-widest group-hover:text-green-700">Accept</span>
                    </button>
                </div>

                <audio autoPlay loop src="/assets/audio/call.mp3" style={{ display: 'none' }} />
            </div>
        </div>
    );
};

export default CallNotify;
