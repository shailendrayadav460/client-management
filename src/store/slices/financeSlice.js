import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import financeService from '../../services/financeService';

export const fetchStocks = createAsyncThunk(
    'finance/fetchStocks',
    async (_, { rejectWithValue }) => {
        try {
            const response = await financeService.getStocks();
            return response.finance?.result ?? response;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

export const fetchMarketTrends = createAsyncThunk(
    'finance/fetchTrends',
    async (_, { rejectWithValue }) => {
        try {
            const response = await financeService.getMarketTrends();
            return response.data ?? response;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

export const fetchTransactions = createAsyncThunk(
    'finance/fetchTransactions',
    async (_, { rejectWithValue }) => {
        try {
            const response = await financeService.getTransactionsData();
            return response.data; // Assuming errorCode check is handled in interceptor or here
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

const financeSlice = createSlice({
    name: 'finance',
    initialState: {
        stocks: [],
        marketTrends: null,
        transactions: [],
        loading: false,
        error: null,
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchStocks.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchStocks.fulfilled, (state, action) => {
                state.loading = false;
                state.stocks = action.payload;
            })
            .addCase(fetchStocks.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(fetchMarketTrends.fulfilled, (state, action) => {
                state.marketTrends = action.payload;
            })
            .addCase(fetchTransactions.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchTransactions.fulfilled, (state, action) => {
                state.loading = false;
                state.transactions = action.payload;
            })
            .addCase(fetchTransactions.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    },
});

export const selectStocks = (state) => state.finance.stocks;
export const selectMarketTrends = (state) => state.finance.marketTrends;
export const selectTransactions = (state) => state.finance.transactions;
export const selectFinanceLoading = (state) => state.finance.loading;
export const selectFinanceError = (state) => state.finance.error;

export default financeSlice.reducer;
