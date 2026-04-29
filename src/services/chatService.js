import api from './api';

const chatService = {
    getChats: async (params = {}) => {
        const response = await api.get('/messages/all', { params });
        return response.data;
    },
    get1to1Messages: async (sender_id, receiver_id) => {
        const response = await api.get('/messages/all');
        return response.data;
    },
    sendMessage1to1: async (data) => {
        const response = await api.post('/messages/send', data);
        return response.data;
    },
    markAsSeen: async (sender_id, receiver_id) => {
        const response = await api.post('/messages/seen', { sender_id, receiver_id });
        return response.data;
    },
    getMessages: async (groupId, lastId = 0) => {
        const response = await api.get(`/messages/group/${groupId}/${lastId}`);
        return response.data;
    },
    uploadFile: async (formData) => {
        const response = await api.post('/uploads', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    }
};

export default chatService;
