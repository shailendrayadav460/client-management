import AgoraRTC from 'agora-rtc-sdk-ng';

const appId = "615c3ce672804f79b09346c73146197d"; // From oldclient/src/agora/callkit.js

let client = null;
let localAudioTrack = null;
let localVideoTrack = null;

export const callService = {
    initClient: () => {
        client = AgoraRTC.createClient({ mode: "rtc", codec: "vp8" });
        return client;
    },

    joinChannel: async (channel, token, uid) => {
        if (!client) callService.initClient();

        await client.join(appId, channel, token || null, uid || null);

        localAudioTrack = await AgoraRTC.createMicrophoneAudioTrack();
        localVideoTrack = await AgoraRTC.createCameraVideoTrack();

        await client.publish([localAudioTrack, localVideoTrack]);

        return { localAudioTrack, localVideoTrack };
    },

    leaveChannel: async () => {
        if (localAudioTrack) {
            localAudioTrack.stop();
            localAudioTrack.close();
        }
        if (localVideoTrack) {
            localVideoTrack.stop();
            localVideoTrack.close();
        }
        if (client) {
            await client.leave();
        }
    },

    onUserPublished: (callback) => {
        client?.on("user-published", callback);
    },

    onUserUnpublished: (callback) => {
        client?.on("user-unpublished", callback);
    },

    subscribeUser: async (user, mediaType) => {
        await client.subscribe(user, mediaType);
        return user;
    }
};

export default callService;
