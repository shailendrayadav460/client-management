import api from './api';

const userService = {
    getMe: async () => {
        const response = await api.get('/users/me');
        return response.data;
    },

    updateProfile: async (id, data) => {
        const response = await api.put(`/users/${id}`, data);
        return response.data;
    },

    updateUserProfileById: async (id, data) => {
        const response = await api.put(`/users/${id}`, data);
        return response.data;
    },

    uploadAvatar: async (formData) => {
        const response = await api.post('/users/profile/upload', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    getSkyflowData: async (userId) => {
        const response = await api.get(`/getdetafrom?UserId=${userId}`);
        return response.data;
    },

    getGallery: async (userId) => {
        const response = await api.get(`/gallery/${userId}`);
        return response.data;
    },
};

export default userService;
