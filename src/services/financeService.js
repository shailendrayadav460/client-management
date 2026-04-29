import api from './api';
import axios from 'axios';

const financeService = {
    getStocks: async () => {
        const response = await api.get('/stock/all_get');
        return response.data;
    },

    getGoogleFinanceData: async (symbol = 'GOOG:NASDAQ') => {
        const response = await api.get(`/serpapi/${symbol}`);
        return response.data;
    },

    getMarketTrends: async () => {
        const response = await api.get('/serpapi/trend/indexes');
        return response.data;
    },

    getYahooStockChart: async (symbol, range = '1d', interval = '5m') => {
        const response = await axios.get(
            `https://apidojo-yahoo-finance-v1.p.rapidapi.com/stock/v2/get-chart`,
            {
                params: {
                    interval,
                    symbol,
                    range,
                    region: "US",
                },
                headers: {
                    "X-RapidAPI-Key": "d8eab7721cmshf7f21b0e88debffp10dcffjsnb5ffefe9fbfc",
                    "X-RapidAPI-Host": "apidojo-yahoo-finance-v1.p.rapidapi.com",
                },
            },
        );
        return response.data.chart.result;
    },

    getTransactionsData: async () => {
        const response = await api.get('/getTransactionsData');
        return response.data;
    },
};

export default financeService;
