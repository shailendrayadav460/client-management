import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import reportService from '../../services/reportService';

export const fetchAllStocks = createAsyncThunk(
    'reports/fetchAllStocks',
    async (_, { rejectWithValue }) => {
        try {
            const data = await reportService.getAllStocks();
            return data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to fetch stocks');
        }
    }
);

export const fetchEstateReports = createAsyncThunk(
    'reports/fetchEstateReports',
    async ({ year, month }, { rejectWithValue }) => {
        try {
            const response = await reportService.getEstateReports(year, month);
            return response.data || [];
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to fetch estate reports');
        }
    }
);

export const fetchCashFlowReports = createAsyncThunk(
    'reports/fetchCashFlowReports',
    async ({ year, month }, { rejectWithValue }) => {
        try {
            const response = await reportService.getCashFlowReports(year, month);
            return response.data || [];
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to fetch cash flow reports');
        }
    }
);

const reportSlice = createSlice({
    name: 'reports',
    initialState: {
        stocks: [],
        estateReports: [],
        cashFlowReports: [],
        loadingStocks: false,
        loadingEstate: false,
        loadingCashFlow: false,
        error: null,
    },
    reducers: {
        clearReportErrors: (state) => {
            state.error = null;
        }
    },
    extraReducers: (builder) => {
        builder
            // Stocks
            .addCase(fetchAllStocks.pending, (state) => {
                state.loadingStocks = true;
                state.error = null;
            })
            .addCase(fetchAllStocks.fulfilled, (state, action) => {
                state.loadingStocks = false;
                state.stocks = Array.isArray(action.payload) ? action.payload : [];
            })
            .addCase(fetchAllStocks.rejected, (state, action) => {
                state.loadingStocks = false;
                state.error = action.payload;
            })
            // Estate Reports
            .addCase(fetchEstateReports.pending, (state) => {
                state.loadingEstate = true;
                state.error = null;
            })
            .addCase(fetchEstateReports.fulfilled, (state, action) => {
                state.loadingEstate = false;
                state.estateReports = Array.isArray(action.payload) ? action.payload : [];
            })
            .addCase(fetchEstateReports.rejected, (state, action) => {
                state.loadingEstate = false;
                state.error = action.payload;
            })
            // Cash Flow Reports
            .addCase(fetchCashFlowReports.pending, (state) => {
                state.loadingCashFlow = true;
                state.error = null;
            })
            .addCase(fetchCashFlowReports.fulfilled, (state, action) => {
                state.loadingCashFlow = false;
                state.cashFlowReports = Array.isArray(action.payload) ? action.payload : [];
            })
            .addCase(fetchCashFlowReports.rejected, (state, action) => {
                state.loadingCashFlow = false;
                state.error = action.payload;
            });
    }
});

export const { clearReportErrors } = reportSlice.actions;

export const selectStocks = (state) => state.reports.stocks;
export const selectEstateReports = (state) => state.reports.estateReports;
export const selectCashFlowReports = (state) => state.reports.cashFlowReports;

export const selectLoadingStocks = (state) => state.reports.loadingStocks;
export const selectLoadingEstate = (state) => state.reports.loadingEstate;
export const selectLoadingCashFlow = (state) => state.reports.loadingCashFlow;

export default reportSlice.reducer;
