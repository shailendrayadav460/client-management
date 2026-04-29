import api from './api';

export const memberService = {
    getMembers: async () => {
        const response = await api.get('/members');
        return response.data;
    },

    createMember: async (formData) => {
        const response = await api.post('/members', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    updateMember: async (uid, formData) => {
        const response = await api.post(`/members/${uid}`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    deleteMember: async (uid) => {
        const response = await api.delete(`/members/${uid}`);
        return response.data;
    }
};
