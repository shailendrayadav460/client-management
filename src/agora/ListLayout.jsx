import React from "react";
import AgoraVideoPlayer from "./components/AgoraVideoPlayer";

export default function ListLayout({
    remoteUsers,
    audioTrack,
    videoTrack,
    size,
    videoOff,
    muted,
    mutedInfo,
    speakingUser
}) {
    const showRemoteUserInfo = (info) => {
        if (!info) return "Unknown";
        const data = info.split("|");
        return data[0];
    };

    return (
        <div className={`video-call-wrapper listview vx-${size}`}>
            <div className="video-participant">
                <div className="participant-action">
                    <button className={`${muted ? "btn-mute" : "btn-unmute"}`}></button>
                    <button
                        className={`${videoOff ? "btn-video-off" : "btn-video-on"}`}
                    ></button>
                </div>
                <span className="name-tag">You</span>
                <AgoraVideoPlayer videoTrack={videoTrack} />
            </div>
            {Object.keys(remoteUsers).length > 0 && Object.keys(remoteUsers).map((id) => (
                <div key={id} className={`video-participant ${speakingUser === id ? 'speaking' : ''}`}>
                    <div className="participant-action">
                        {mutedInfo[id]?.audio ? (
                            <button className="btn-mute"></button>
                        ) : (
                            <button className="btn-unmute"></button>
                        )}
                        {mutedInfo[id]?.video ? (
                            <button className="btn-video-off"></button>
                        ) : (
                            <button className="btn-video-on"></button>
                        )}
                    </div>
                    <span className="name-tag">
                        {showRemoteUserInfo(remoteUsers[id]?.uid)}
                    </span>
                    <AgoraVideoPlayer
                        videoTrack={remoteUsers[id]?.videoTrack}
                        audioTrack={remoteUsers[id]?.audioTrack}
                    />
                </div>
            ))}
        </div>
    );
}
