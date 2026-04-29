import AgoraRTC from "agora-rtc-sdk-ng";

export const createMicrophoneAudioTrack = async (
    options = {
        encoderConfig: "music_standard",
    }
) => {
    return AgoraRTC.createMicrophoneAudioTrack(options);
};

export const createCameraVideoTrack = async (options = {}) => {
    return AgoraRTC.createCameraVideoTrack(options);
};

export const loadImage = async (url) => {
    return new Promise((resolve, reject) => {
        if (!url) {
            const msg = "image url is empty";
            reject(new Error(msg));
        }
        const image = new Image();
        image.src = url;
        image.style.cssText = "display:none;width:100px;height:100px;";
        image.crossOrigin = "anonymous";
        image.onload = () => {
            resolve(image);
        };
        image.onerror = (e) => reject(e);
        document.body.appendChild(image);
    });
};

export const isDev = () => {
    const MODE = import.meta.env.MODE;
    return MODE.includes("dev") || MODE.includes("development");
};

export const isProd = () => {
    const MODE = import.meta.env.MODE;
    return MODE.includes("prod") || MODE.includes("production");
};
