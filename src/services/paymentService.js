import api from './api';

const paymentService = {
    initiatePayment: async (data) => {
        const response = await api.post('/sky/create/payment', data, {
            headers: {
                'X-Skyflow-Authorization': import.meta.env.VITE_SKYFLOW_KEY,
            },
        });
        return response.data;
    },

    updatePayment: async (data) => {
        const response = await api.put('/payment/update', data);
        return response.data;
    },

    getPaymentHistory: async () => {
        const response = await api.get('/payment/history');
        return response.data;
    },

    getBills: async (moniteEntityId) => {
        const response = await api.get(`/payables/${moniteEntityId}`);
        return response.data;
    },

    addBill: async (data) => {
        const response = await api.post('/bill/create', data);
        return response.data;
    },

    getVendors: async () => {
        const response = await api.get('/vendor/get');
        return response.data;
    },

    getCardDetails: async () => {
        const response = await api.get('/sky/card-details');
        return response.data;
    },

    downloadInvoice: async () => {
        const response = await api.get('/pdf/download', {
            responseType: 'blob',
        });
        return response.data;
    },
};

export default paymentService;
