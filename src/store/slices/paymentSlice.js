import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import paymentService from '../../services/paymentService';

export const fetchPaymentHistory = createAsyncThunk(
    'payment/fetchHistory',
    async (_, { rejectWithValue }) => {
        try {
            const response = await paymentService.getPaymentHistory();
            return response.data ?? response;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

export const fetchBills = createAsyncThunk(
    'payment/fetchBills',
    async (moniteEntityId, { rejectWithValue }) => {
        try {
            const response = await paymentService.getBills(moniteEntityId);
            return response.data ?? response;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

const paymentSlice = createSlice({
    name: 'payment',
    initialState: {
        history: [],
        bills: [],
        loading: false,
        error: null,
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchPaymentHistory.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchPaymentHistory.fulfilled, (state, action) => {
                state.loading = false;
                state.history = action.payload;
            })
            .addCase(fetchPaymentHistory.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(fetchBills.fulfilled, (state, action) => {
                state.bills = action.payload;
            });
    },
});

export const selectPaymentHistory = (state) => state.payment.history;
export const selectBills = (state) => state.payment.bills;
export const selectPaymentLoading = (state) => state.payment.loading;
export const selectPaymentError = (state) => state.payment.error;

export default paymentSlice.reducer;
