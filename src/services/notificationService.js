import api from './api';

const notificationService = {
    getNotifications: async () => {
        const response = await api.get('/notifications');
        return response.data;
    },

    updateNotificationCount: async (id) => {
        const response = await api.get(`/notifications/count-update/${id}`);
        return response.data;
    },
};

export default notificationService;
