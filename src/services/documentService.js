import api from './api';

export const documentService = {
    getFolders: async () => {
        const response = await api.get('/folders');
        return response.data;
    },

    getDocuments: async (folderId) => {
        const response = await api.get(`/documents/${folderId}`);
        return response.data;
    },

    createFolder: async (folderData) => {
        const response = await api.post('/folders', folderData);
        return response.data;
    },

    updateFolder: async (id, folderData) => {
        const response = await api.put(`/folders/${id}`, folderData);
        return response.data;
    },

    deleteFolder: async (id) => {
        const response = await api.delete(`/folders/${id}`);
        return response.data;
    },

    uploadDocument: async (formData) => {
        const response = await api.post('/documents', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    }
};
