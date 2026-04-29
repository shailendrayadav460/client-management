import api from './api';

const reportService = {
    /**
     * Fetch all stock data
     * GET /stock/all_get
     */
    getAllStocks: async () => {
        const response = await api.get('stock/all_get');
        // Old client extracted response.data.finance.result
        return response.data?.finance?.result || response.data;
    },

    /**
     * Fetch Estate Reports
     * GET /reports/show/estate/:year/:month
     */
    getEstateReports: async (year, month) => {
        const response = await api.get(`reports/show/estate/${year}/${month}`);
        return response.data;
    },

    /**
     * Fetch Cash Flow Reports
     * GET /reports/show/cashflow/:year/:month
     */
    getCashFlowReports: async (year, month) => {
        const response = await api.get(`reports/show/cashflow/${year}/${month}`);
        return response.data;
    }
};

export default reportService;
