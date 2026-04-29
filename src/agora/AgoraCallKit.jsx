import React, { useEffect, useState, useRef } from "react";
import AgoraRTC from "agora-rtc-sdk-ng";
import VirtualBackgroundExtension from "agora-extension-virtual-background";
import { useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import { Tooltip } from "@mui/material";

import {
    createCameraVideoTrack,
    createMicrophoneAudioTrack,
} from "./utils/agoraUtils";
import AgoraVideoPlayer from "./components/AgoraVideoPlayer";
import GridLayout from "./GridLayout";
import ListLayout from "./ListLayout";
import CallSettingsDialog from "./CallSettingsDialog";

import "./callkit.css";
import "./custom.css";

const appId = import.meta.env.VITE_AGORA_APP_ID || "615c3ce672804f79b09346c73146197d";

let client = null;
let clientScreenShare = null;
const codec = "vp8";

let denoiser = null;
let processor = null;
let processorIsDisable = true;
let screenShared = false;

const AgoraCallKit = ({ onLeave, channel: propsChannel }) => {
    const localUser = useSelector((state) => state.user.currentUser);
    const { channel: urlChannel } = useParams();
    const channel = propsChannel || urlChannel || "avertisystems";

    const [joined, setJoined] = useState(false);
    const [videoTrack, setVideoTrack] = useState(null);
    const [audioTrack, setAudioTrack] = useState(null);
    const [remoteUsers, setRemoteUsers] = useState({});
    const [size, setSize] = useState(0);
    const [muted, setMuted] = useState(false);
    const [videoOff, setVideoOff] = useState(false);
    const [screenTrack, setScreenTrack] = useState(null);
    const [screenShareState, setScreenShareState] = useState(false);
    const [mutedInfo, setMutedInfo] = useState({});
    const [speakingUser, setSpeakingUser] = useState(null);
    const [showModal, setShowModal] = useState(false);

    // Refs to always hold the latest track references — avoids stale closures in cleanup
    const audioTrackRef = useRef(null);
    const videoTrackRef = useRef(null);
    const screenTrackRef = useRef(null);
    const joinedRef = useRef(false);

    const initializeProcessor = async (videoTrack) => {
        if (!videoTrack) return null;

        denoiser = denoiser || (() => {
            let extension = new VirtualBackgroundExtension();
            AgoraRTC.registerExtensions([extension]);
            return extension;
        })();

        if (!processor) {
            processor = denoiser.createProcessor();
            processor.eventBus.on("PERFORMANCE_WARNING", () => {
                console.warn("Performance warning!");
            });
            try {
                // In Vite, wasms should be in public folder or handled correctly
                await processor.init();
            } catch (error) {
                console.error("Processor init failed", error);
                processor = null;
                return null;
            }
        }

        videoTrack.pipe(processor).pipe(videoTrack.processorDestination);
        return processor;
    };

    const enableVirtualBackground = async () => {
        if (processor && processorIsDisable) {
            try {
                await processor.enable();
                processorIsDisable = false;
            } catch (e) {
                console.error("enable VirtualBackground failure", e);
            }
        }
    };

    const disableVirtualBackground = async () => {
        if (processor && !processorIsDisable) {
            try {
                await processor.disable();
                processorIsDisable = true;
            } catch (e) {
                console.error("disable VirtualBackground failure", e);
            }
        }
    };

    const initTracks = async () => {
        try {
            const tracks = await Promise.all([
                createMicrophoneAudioTrack(),
                createCameraVideoTrack({
                    encoderConfig: "720p_1",
                }),
            ]);
            audioTrackRef.current = tracks[0];
            videoTrackRef.current = tracks[1];
            setAudioTrack(tracks[0]);
            setVideoTrack(tracks[1]);
            return tracks;
        } catch (error) {
            console.error("Failed to init tracks", error);
            return [null, null];
        }
    };

    const handleUserPublished = async (user, mediaType) => {
        await client.subscribe(user, mediaType);
        setRemoteUsers((pre) => ({ ...pre, [user.uid]: user }));
        setMutedInfo((prev) => ({
            ...prev,
            [user.uid]: { ...prev[user.uid], [mediaType]: false }
        }));
    };

    const handleUserUnpublished = (user, mediaType) => {
        setMutedInfo((prev) => ({
            ...prev,
            [user.uid]: { ...prev[user.uid], [mediaType]: true }
        }));
    };

    const handleUserLeft = (user) => {
        setRemoteUsers((pre) => {
            const newUsers = { ...pre };
            delete newUsers[user.uid];
            return newUsers;
        });
    };

    const handleUserPublishedScreen = async (user, mediaType) => {
        await clientScreenShare.subscribe(user, mediaType);
        setScreenTrack(user.videoTrack);
        if (screenShared && screenTrack) {
            await clientScreenShare.unpublish(screenTrack);
            setScreenShareState(false);
            screenShared = false;
        }
    };

    const handleUserUnpublishedScreen = () => {
        setScreenTrack(null);
    };

    const join = async () => {
        if (!localUser) return;
        try {
            clientScreenShare = AgoraRTC.createClient({ mode: "rtc", codec });
            clientScreenShare.on("user-published", handleUserPublishedScreen);
            clientScreenShare.on("user-unpublished", handleUserUnpublishedScreen);

            client = AgoraRTC.createClient({ mode: "rtc", codec });
            client.on("user-published", handleUserPublished);
            client.on("user-unpublished", handleUserUnpublished);
            client.on("user-left", handleUserLeft);
            client.enableAudioVolumeIndicator();
            client.on("volume-indicator", (volumes) => {
                const loudest = volumes.reduce((acc, v) => (v.level > acc.level ? v : acc), { uid: null, level: 0 });
                setSpeakingUser(loudest.uid);
            });

            let [aTrack, vTrack] = [audioTrackRef.current, videoTrackRef.current];
            if (!aTrack && !vTrack) {
                [aTrack, vTrack] = await initTracks();
            }

            const id = `${localUser.name || 'User'}|${localUser.id || Date.now()}`;
            await clientScreenShare.join(appId, channel + "screen", null, id + " - screen");
            await client.join(appId, channel, null, id);

            const tracksToPublish = [];
            if (aTrack) tracksToPublish.push(aTrack);
            if (vTrack) tracksToPublish.push(vTrack);

            if (tracksToPublish.length > 0) {
                await client.publish(tracksToPublish);
            }

            joinedRef.current = true;
            setJoined(true);
        } catch (error) {
            console.error("Join failed", error);
        }
    };

    const stopAllTracks = () => {
        // Always use refs so we always get the latest track references (avoids stale closures)
        const aTrack = audioTrackRef.current;
        const vTrack = videoTrackRef.current;
        const sTrack = screenTrackRef.current;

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
        if (sTrack) {
            const track = Array.isArray(sTrack) ? sTrack[0] : sTrack;
            try { track.stop(); } catch (_) { }
            try { track.close(); } catch (_) { }
            screenTrackRef.current = null;
        }
    };

    const leave = async () => {
        stopAllTracks();
        setAudioTrack(null);
        setVideoTrack(null);
        setScreenTrack(null);
        setRemoteUsers({});
        try { await client?.leave(); } catch (_) { }
        try { await clientScreenShare?.leave(); } catch (_) { }
        joinedRef.current = false;
        setJoined(false);
        if (onLeave) onLeave();
    };

    useEffect(() => {
        if (localUser && !joinedRef.current) {
            join();
        }
        return () => {
            // Use ref to avoid stale closure — always reflects current joined state
            if (joinedRef.current) {
                leave();
            } else {
                // Component unmounted before join completed — still release any acquired tracks
                stopAllTracks();
            }
        };
    }, [localUser]);

    useEffect(() => {
        setSize(Object.keys(remoteUsers).length);
    }, [remoteUsers]);

    const toggleAudio = async () => {
        if (!audioTrack) return;
        await audioTrack.setMuted(!muted);
        setMuted(!muted);
    };

    const toggleVideo = async () => {
        if (!videoTrack) return;
        await videoTrack.setMuted(!videoOff);
        setVideoOff(!videoOff);
    };

    const initScreenShare = async () => {
        if (screenShared) return;
        try {
            const st = await AgoraRTC.createScreenVideoTrack({
                encoderConfig: "1080p_1",
                optimizationMode: "detail",
            });
            const track = Array.isArray(st) ? st[0] : st;
            await clientScreenShare.publish(track);
            setScreenTrack(st);
            setScreenShareState(true);
            screenShared = true;
        } catch (e) {
            console.error(e);
        }
    };

    const stopScreenShare = async () => {
        if (screenTrack) {
            const track = Array.isArray(screenTrack) ? screenTrack[0] : screenTrack;
            await clientScreenShare.unpublish(track);
            track.close();
            setScreenTrack(null);
            setScreenShareState(false);
            screenShared = false;
        }
    };

    const changeBackground = async (type, value) => {
        if (!videoTrack) return;
        await initializeProcessor(videoTrack);

        if (type === "original") {
            await disableVirtualBackground();
            return;
        }

        await enableVirtualBackground();
        const options = {};

        if (type === "blur") {
            options.type = "blur";
            options.blurDegree = 1;
            processor.setOptions(options);
        }

        if (type === "image") {
            const img = new Image();
            img.src = value;
            img.onload = () => {
                options.type = "img";
                options.source = img;
                processor.setOptions(options);
            };
        }
    };

    return (
        <div className="video-call-container">
            <div className="app-container">
                <div className="app-main">
                    {screenTrack !== null ? (
                        <div className="video-call-wrapper vx-0">
                            <div className="video-participant">
                                <AgoraVideoPlayer videoTrack={Array.isArray(screenTrack) ? screenTrack[0] : screenTrack} />
                            </div>
                        </div>
                    ) : (
                        <GridLayout
                            remoteUsers={remoteUsers}
                            audioTrack={audioTrack}
                            videoTrack={videoTrack}
                            size={size}
                            videoOff={videoOff}
                            muted={muted}
                            mutedInfo={mutedInfo}
                            speakingUser={speakingUser}
                        />
                    )}

                    <div className="video-call-actions">
                        <Tooltip title={muted ? "Unmute" : "Mute"}>
                            <button onClick={toggleAudio} className={`video-action-button ${muted ? 'mic' : 'mic-off'}`} />
                        </Tooltip>
                        <Tooltip title={videoOff ? "Start Video" : "Stop Video"}>
                            <button onClick={toggleVideo} className={`video-action-button ${videoOff ? 'video-off' : 'video-on'}`} />
                        </Tooltip>
                        <Tooltip title={screenShareState ? "Stop Sharing" : "Share Screen"}>
                            <button onClick={screenShareState ? stopScreenShare : initScreenShare}
                                className={`video-action-button sharescreen ${screenShareState ? 'activescreen' : ''}`} />
                        </Tooltip>
                        {joined && (
                            <button onClick={leave} className="video-action-button endcall">Leave</button>
                        )}
                        <button onClick={() => setShowModal(true)} className="video-action-button magnifier">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path fillRule="evenodd" clipRule="evenodd" d="M12 8.25C9.92894 8.25 8.25 9.92893 8.25 12C8.25 14.0711 9.92894 15.75 12 15.75C14.0711 15.75 15.75 14.0711 15.75 12C15.75 9.92893 14.0711 8.25 12 8.25ZM9.75 12C9.75 10.7574 10.7574 9.75 12 9.75C13.2426 9.75 14.25 10.7574 14.25 12C14.25 13.2426 13.2426 14.25 12 14.25C10.7574 14.25 9.75 13.2426 9.75 12Z" fill="#1C274C" />
                                <path fillRule="evenodd" clipRule="evenodd" d="M11.9747 1.25C11.5303 1.24999 11.1592 1.24999 10.8546 1.27077C10.5375 1.29241 10.238 1.33905 9.94761 1.45933C9.27379 1.73844 8.73843 2.27379 8.45932 2.94762C8.31402 3.29842 8.27467 3.66812 8.25964 4.06996C8.24756 4.39299 8.08454 4.66251 7.84395 4.80141C7.60337 4.94031 7.28845 4.94673 7.00266 4.79568C6.64714 4.60777 6.30729 4.45699 5.93083 4.40743C5.20773 4.31223 4.47642 4.50819 3.89779 4.95219C3.64843 5.14353 3.45827 5.3796 3.28099 5.6434C3.11068 5.89681 2.92517 6.21815 2.70294 6.60307L2.67769 6.64681C2.45545 7.03172 2.26993 7.35304 2.13562 7.62723C1.99581 7.91267 1.88644 8.19539 1.84541 8.50701C1.75021 9.23012 1.94617 9.96142 2.39016 10.5401C2.62128 10.8412 2.92173 11.0602 3.26217 11.2741C3.53595 11.4461 3.68788 11.7221 3.68786 12C3.68785 12.2778 3.53592 12.5538 3.26217 12.7258C2.92169 12.9397 2.62121 13.1587 2.39007 13.4599C1.94607 14.0385 1.75012 14.7698 1.84531 15.4929C1.88634 15.8045 1.99571 16.0873 2.13552 16.3727C2.26983 16.6469 2.45535 16.9682 2.67758 17.3531L2.70284 17.3969C2.92507 17.7818 3.11058 18.1031 3.28089 18.3565C3.45817 18.6203 3.64833 18.8564 3.89769 19.0477C4.47632 19.4917 5.20763 19.6877 5.93073 19.5925C6.30717 19.5429 6.647 19.3922 7.0025 19.2043C7.28833 19.0532 7.60329 19.0596 7.8439 19.1986C8.08452 19.3375 8.24756 19.607 8.25964 19.9301C8.27467 20.3319 8.31403 20.7016 8.45932 21.0524C8.73843 21.7262 9.27379 22.2616 9.94761 22.5407C10.238 22.661 10.5375 22.7076 10.8546 22.7292C11.1592 22.75 11.5303 22.75 11.9747 22.75H12.0252C12.4697 22.75 12.8407 22.75 13.1454 22.7292C13.4625 22.7076 13.762 22.661 14.0524 22.5407C14.7262 22.2616 15.2616 21.7262 15.5407 21.0524C15.686 20.7016 15.7253 20.3319 15.7403 19.93C15.7524 19.607 15.9154 19.3375 16.156 19.1985C16.3966 19.0596 16.7116 19.0532 16.9974 19.2042C17.3529 19.3921 17.6927 19.5429 18.0692 19.5924C18.7923 19.6876 19.5236 19.4917 20.1022 19.0477C20.3516 18.8563 20.5417 18.6203 20.719 18.3565C20.8893 18.1031 21.0748 17.7818 21.297 17.3969L21.3223 17.3531C21.5445 16.9682 21.7301 16.6468 21.8644 16.3726C22.0042 16.0872 22.1135 15.8045 22.1546 15.4929C22.2498 14.7697 22.0538 14.0384 21.6098 13.4598C21.3787 13.1586 21.0782 12.9397 20.7378 12.7258C20.464 12.5538 20.3121 12.2778 20.3121 11.9999C20.3121 11.7221 20.464 11.4462 20.7377 11.2742C21.0783 11.0603 21.3788 10.8414 21.6099 10.5401C22.0539 9.96149 22.2499 9.23019 22.1547 8.50708C22.1136 8.19546 22.0043 7.91274 21.8645 7.6273C21.7302 7.35313 21.5447 7.03183 21.3224 6.64695L21.2972 6.60318C21.0749 6.21825 20.8894 5.89688 20.7191 5.64347C20.5418 5.37967 20.3517 5.1436 20.1023 4.95225C19.5237 4.50826 18.7924 4.3123 18.0692 4.4075C17.6928 4.45706 17.353 4.60782 16.9975 4.79572C16.7117 4.94679 16.3967 4.94036 16.1561 4.80144C15.9155 4.66253 15.7524 4.39297 15.7403 4.06991C15.7253 3.66808 15.686 3.2984 15.5407 2.94762C15.2616 2.27379 14.7262 1.73844 14.0524 1.45933C13.762 1.33905 13.4625 1.29241 13.1454 1.27077C12.8407 1.24999 12.4697 1.24999 12.0252 1.25H11.9747" fill="#1C274C" />
                            </svg>
                            <span>Settings</span>
                        </button>
                    </div>
                </div>

                {screenTrack !== null && (
                    <div className="right-side show">
                        <ListLayout
                            remoteUsers={remoteUsers}
                            audioTrack={audioTrack}
                            videoTrack={videoTrack}
                            size={size}
                            videoOff={videoOff}
                            muted={muted}
                            mutedInfo={mutedInfo}
                            speakingUser={speakingUser}
                        />
                    </div>
                )}

                {showModal && (
                    <div className="setting_modal-overlay" onClick={() => setShowModal(false)}>
                        <div className="setting_modal-content" onClick={e => e.stopPropagation()}>
                            <button className="close-button" onClick={() => setShowModal(false)}>&times;</button>
                            <h2 className="text-xl font-bold mb-4">Call Settings</h2>
                            <CallSettingsDialog changeBackground={changeBackground} />
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AgoraCallKit;
