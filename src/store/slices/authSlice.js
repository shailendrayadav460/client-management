import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import authService from '../../services/authService';

export const login = createAsyncThunk(
    'auth/login',
    async (credentials, { rejectWithValue }) => {
        try {
            const data = await authService.login(credentials);
            localStorage.setItem('AUTH_TOKEN', data.accessToken);
            localStorage.setItem('isAuthenticated', 'true');
            return data;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

export const validateOtp = createAsyncThunk(
    'auth/validateOtp',
    async (otpData, { rejectWithValue }) => {
        try {
            const data = await authService.validateOtp(otpData);
            localStorage.setItem('AUTH_TOKEN', data.accessToken);
            localStorage.setItem('isAuthenticated', 'true');
            return data;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

const authSlice = createSlice({
    name: 'auth',
    initialState: {
        token: localStorage.getItem('AUTH_TOKEN'),
        isAuthenticated: localStorage.getItem('isAuthenticated') === 'true',
        loading: false,
        error: null,
    },
    reducers: {
        logout(state) {
            authService.logout();
            state.token = null;
            state.isAuthenticated = false;
            state.error = null;
        },
        clearError(state) {
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(login.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(login.fulfilled, (state, action) => {
                state.loading = false;
                state.isAuthenticated = true;
                state.token = action.payload.accessToken;
            })
            .addCase(login.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(validateOtp.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(validateOtp.fulfilled, (state, action) => {
                state.loading = false;
                state.isAuthenticated = true;
                state.token = action.payload.accessToken;
            })
            .addCase(validateOtp.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    },
});

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;
