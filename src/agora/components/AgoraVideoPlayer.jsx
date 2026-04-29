import React, { useRef, useLayoutEffect, forwardRef } from "react";

const AgoraVideoPlayer = forwardRef((props, ref) => {
    const { videoTrack, audioTrack, config, onClick = () => { } } = props;

    const vidDiv = useRef(null);

    useLayoutEffect(() => {
        if (vidDiv.current !== null && videoTrack) {
            videoTrack.play(vidDiv.current, config);
        }
        return () => {
            videoTrack?.stop();
        };
    }, [videoTrack, config]);

    useLayoutEffect(() => {
        if (audioTrack) {
            audioTrack.play();
        }
        return () => {
            audioTrack?.stop();
        };
    }, [audioTrack]);

    return (
        <div
            ref={vidDiv}
            className="agora-video-player"
            style={{
                width: "100%",
                height: "100%",
                minWidth: "320px",
                minHeight: "180px",
            }}
            onClick={onClick}
        />
    );
});

AgoraVideoPlayer.displayName = "AgoraVideoPlayer";

export default AgoraVideoPlayer;
