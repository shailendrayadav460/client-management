
import React, { useEffect, useState, useRef } from 'react';
import { useParams } from 'react-router-dom';
import AgoraRTC from 'agora-rtc-sdk-ng';
import { Mic, MicOff, Video, VideoOff, PhoneOff, MonitorUp, Users } from 'lucide-react';
import { useSelector } from 'react-redux';
import { selectCurrentUser } from '../store/slices/userSlice';
import { cn } from '../utils/cn';

const APP_ID = "615c3ce672804f79b09346c73146197d";

// Simplified Call Kit directly derived from Old Client's AgoraCallKit
export function CallRoom() {
    const { channel } = useParams();
    const localUser = useSelector(selectCurrentUser);

    const [joined, setJoined] = useState(false);
    const [localVideoTrack, setLocalVideoTrack] = useState(null);
    const [localAudioTrack, setLocalAudioTrack] = useState(null);
    const [remoteUsers, setRemoteUsers] = useState({});

    const [isMuted, setIsMuted] = useState(false);
    const [isVideoOff, setIsVideoOff] = useState(false);

    const clientRef = useRef(null);
    const localVideoContainerRef = useRef(null);

    // Refs to avoid stale closures in cleanup
    const audioTrackRef = useRef(null);
    const videoTrackRef = useRef(null);
    const joinedRef = useRef(false);

    const channelName = channel || "avertisystems";

    useEffect(() => {
        // Initialize Agora client on mount
        if (!clientRef.current) {
            clientRef.current = AgoraRTC.createClient({ mode: "rtc", codec: "vp8" });
        }

        const client = clientRef.current;

        const handleUserPublished = async (user, mediaType) => {
            await client.subscribe(user, mediaType);
            setRemoteUsers(prev => ({ ...prev, [user.uid]: user }));

            if (mediaType === "video") {
                const containerId = `remote - video - ${user.uid} `;
                console.log("Playing remote video for config: ", containerId);
                setTimeout(() => {
                    const el = document.getElementById(containerId);
                    if (el) user.videoTrack.play(el);
                }, 100);
            }
            if (mediaType === "audio") {
                user.audioTrack.play();
            }
        };

        const handleUserUnpublished = (user, mediaType) => {
            // Let react handle the re-render when video disappears
        };

        const handleUserLeft = (user) => {
            setRemoteUsers(prev => {
                const newUsers = { ...prev };
                delete newUsers[user.uid];
                return newUsers;
            });
        };

        client.on("user-published", handleUserPublished);
        client.on("user-unpublished", handleUserUnpublished);
        client.on("user-left", handleUserLeft);

        return () => {
            client.off("user-published", handleUserPublished);
            client.off("user-unpublished", handleUserUnpublished);
            client.off("user-left", handleUserLeft);

            // Use ref to avoid stale closure — always reflects current joined state
            if (joinedRef.current) leaveCall();
        };
    }, []);

    const joinCall = async () => {
        if (!localUser?.id) return;

        try {
            const client = clientRef.current;
            const uidStr = `${localUser.name}| ${localUser.id} `;

            await client.join(APP_ID, channelName, null, uidStr);

            // Create local tracks
            const audioTrack = await AgoraRTC.createMicrophoneAudioTrack();
            const videoTrack = await AgoraRTC.createCameraVideoTrack({ encoderConfig: "720p_1" });

            audioTrackRef.current = audioTrack;
            videoTrackRef.current = videoTrack;
            setLocalAudioTrack(audioTrack);
            setLocalVideoTrack(videoTrack);

            await client.publish([audioTrack, videoTrack]);
            joinedRef.current = true;
            setJoined(true);

            // Play local video
            setTimeout(() => {
                if (localVideoContainerRef.current) {
                    videoTrack.play(localVideoContainerRef.current);
                }
            }, 100);

        } catch (error) {
            console.error("Agora join failed:", error);
            // Fallback UI or toast can go here
        }
    };

    const leaveCall = async () => {
        try {
            // Always read from refs to avoid stale state closures
            const aTrack = audioTrackRef.current;
            const vTrack = videoTrackRef.current;

            if (aTrack) {
                try { aTrack.stop(); } catch (_) { }
                try { aTrack.close(); } catch (_) { }
                audioTrackRef.current = null;
            }
            if (vTrack) {
                try { vTrack.stop(); } catch (_) { }
                try { vTrack.close(); } catch (_) { }
                videoTrackRef.current = null;
            }

            setLocalAudioTrack(null);
            setLocalVideoTrack(null);

            try { await clientRef.current?.leave(); } catch (_) { }
            joinedRef.current = false;
            setJoined(false);
            window.close(); // Standard behavior for popup clients
        } catch (e) {
            console.error(e);
            window.close();
        }
    };

    const toggleAudio = async () => {
        if (!localAudioTrack) return;
        await localAudioTrack.setMuted(!isMuted);
        setIsMuted(!isMuted);
    };

    const toggleVideo = async () => {
        if (!localVideoTrack) return;
        await localVideoTrack.setMuted(!isVideoOff);
        setIsVideoOff(!isVideoOff);
    };

    // Auto join on mount if user is populated
    useEffect(() => {
        if (localUser?.id && !joinedRef.current) {
            joinCall();
        }
    }, [localUser?.id]);

    const remotePeersList = Object.values(remoteUsers);

    return (
        <div className="flex flex-col h-screen overflow-hidden bg-gray-950 font-sans text-gray-100 relative">

            {/* Call Header */}
            <header className="absolute top-0 inset-x-0 p-4 z-50 bg-gradient-to-b from-black/60 to-transparent flex justify-between items-center">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-orange-500/20 text-orange-400 flex items-center justify-center border border-orange-500/30 backdrop-blur-sm">
                        <Users size={20} />
                    </div>
                    <div>
                        <h2 className="font-semibold text-sm">Meeting Room</h2>
                        <p className="text-xs text-gray-400 font-mono">{channelName}</p>
                    </div>
                </div>

                <div className="bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full border border-gray-800 flex items-center gap-2">
                    <div className={cn("w-2 h-2 rounded-full", joined ? "bg-green-500" : "bg-orange-500 animate-pulse")}></div>
                    <span className="text-xs font-semibold tracking-wide text-gray-300 uppercase">
                        {joined ? "Connected" : "Connecting..."}
                    </span>
                </div>
            </header>

            {/* Video Grid Matrix */}
            <main className="flex-1 relative w-full h-full p-4 pt-20 pb-28 md:p-8 flex items-center justify-center">

                <div className={cn(
                    "w-full h-full max-w-7xl mx-auto grid gap-4",
                    remotePeersList.length === 0 ? "grid-cols-1 max-w-4xl" : "",
                    remotePeersList.length === 1 ? "grid-cols-1 md:grid-cols-2" : "",
                    remotePeersList.length > 1 ? "grid-cols-2 md:grid-cols-3 lg:grid-cols-4" : ""
                )}>
                    {/* Local Video Always Exists (unless not joined) */}
                    <div className="relative w-full h-full bg-gray-900 rounded-3xl overflow-hidden border border-gray-800 shadow-2xl group flex flex-col justify-end">
                        <div
                            ref={localVideoContainerRef}
                            className={cn("absolute inset-0 z-0", isVideoOff && "hidden")}
                        ></div>

                        {isVideoOff && (
                            <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-900">
                                <div className="w-20 h-20 rounded-full bg-gray-800 flex items-center justify-center text-gray-400">
                                    <span className="text-2xl font-bold">{localUser?.name?.charAt(0) || "Y"}</span>
                                </div>
                            </div>
                        )}

                        <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-gray-950/90 to-transparent z-10 flex justify-between items-end">
                            <div className="flex items-center gap-2">
                                <span className="bg-gray-800/80 backdrop-blur text-xs font-medium px-2 py-1 rounded-md text-white">
                                    You
                                </span>
                                {isMuted && <MicOff size={14} className="text-red-400" />}
                            </div>
                        </div>
                    </div>

                    {/* Remote Videos */}
                    {remotePeersList.map(peer => {
                        const nameParts = peer.uid.split('|'); // Assuming uid is "Name|ID"
                        const displayName = nameParts[0] || "Guest";

                        return (
                            <div key={peer.uid} className="relative w-full h-full bg-gray-900 rounded-3xl overflow-hidden border border-gray-800 shadow-2xl flex flex-col justify-end">
                                <div id={`remote - video - ${peer.uid} `} className="absolute inset-0 z-0"></div>

                                {!peer.hasVideo && (
                                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-900">
                                        <div className="w-20 h-20 rounded-full bg-gray-800 flex items-center justify-center text-gray-500">
                                            <span className="text-2xl font-bold">{displayName.charAt(0)}</span>
                                        </div>
                                    </div>
                                )}

                                <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-gray-950/90 to-transparent z-10 flex justify-between items-end">
                                    <div className="flex items-center gap-2">
                                        <span className="bg-gray-800/80 backdrop-blur text-xs font-medium px-2 py-1 rounded-md text-white">
                                            {displayName}
                                        </span>
                                        {!peer.hasAudio && <MicOff size={14} className="text-red-400" />}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

            </main>

            {/* Controls Dock */}
            <footer className="absolute bottom-0 inset-x-0 pb-8 pt-24 bg-gradient-to-t from-gray-950 via-gray-950/80 to-transparent flex justify-center z-50 pointer-events-none">
                <div className="pointer-events-auto flex items-center gap-4 bg-gray-900/60 backdrop-blur-xl border border-gray-700/50 p-2.5 rounded-[2rem] shadow-2xl">

                    <button
                        onClick={toggleAudio}
                        className={cn(
                            "w-12 h-12 rounded-full flex items-center justify-center transition-all hover:scale-105 active:scale-95",
                            isMuted ? "bg-red-500/20 text-red-400 hover:bg-red-500/30" : "bg-gray-700/50 text-white hover:bg-gray-600/50"
                        )}
                    >
                        {isMuted ? <MicOff size={20} /> : <Mic size={20} />}
                    </button>

                    <button
                        onClick={toggleVideo}
                        className={cn(
                            "w-12 h-12 rounded-full flex items-center justify-center transition-all hover:scale-105 active:scale-95",
                            isVideoOff ? "bg-red-500/20 text-red-400 hover:bg-red-500/30" : "bg-gray-700/50 text-white hover:bg-gray-600/50"
                        )}
                    >
                        {isVideoOff ? <VideoOff size={20} /> : <Video size={20} />}
                    </button>

                    <div className="w-px h-8 bg-gray-700 mx-1 rounded-full"></div>

                    <button
                        className="w-12 h-12 rounded-full flex items-center justify-center bg-gray-700/50 text-white hover:bg-gray-600/50 transition-all hover:scale-105 active:scale-95"
                    >
                        <MonitorUp size={20} />
                    </button>

                    {joined && (
                        <button
                            onClick={leaveCall}
                            className="w-16 h-12 rounded-full flex items-center justify-center bg-red-500 text-white shadow-lg shadow-red-500/20 hover:bg-red-600 transition-all hover:scale-105 active:scale-95 ml-2"
                        >
                            <PhoneOff size={20} />
                        </button>
                    )}

                </div>
            </footer>
        </div>
    );
}

export default CallRoom;
