import api from './api';

const authService = {
    login: async (credentials) => {
        const response = await api.post('/login', credentials);
        return response.data;
    },

    generateOtp: async (data) => {
        const response = await api.post('/generate-otp', data);
        return response.data;
    },

    validateOtp: async (data) => {
        const response = await api.post('/otp/login', data);
        return response.data;
    },

    resetPassword: async (data) => {
        const response = await api.post('/password/reset', {
            token: data.token,
            email: data.email,
            password: data.password,
            password_confirmation: data.confirmPassword,
        });
        return response.data;
    },

    forgotPassword: async (email) => {
        const response = await api.post('/password/reset-request', { email });
        return response.data;
    },

    changePassword: async (data) => {
        const response = await api.post('/users/password/change', data);
        return response.data;
    },

    logout: () => {
        localStorage.removeItem('AUTH_TOKEN');
        localStorage.removeItem('userDetail');
        localStorage.removeItem('isAuthenticated');
        localStorage.removeItem('authToken'); // Legacy
        localStorage.removeItem('user');      // Legacy
    },
};

export default authService;
