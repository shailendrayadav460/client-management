import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import notificationService from '../../services/notificationService';

// ── Thunks ─────────────────────────────────────────────────────────────────────

/** Fetch all notifications — GET /api/v1/notifications */
export const fetchNotifications = createAsyncThunk(
    'notifications/fetchAll',
    async (_, { rejectWithValue }) => {
        try {
            const response = await notificationService.getNotifications();
            // API returns: { count, notifications: { data: [...] } }
            return {
                count: response.count ?? 0,
                items: response.notifications?.data ?? response.data ?? [],
            };
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

/** Mark a notification read — GET /api/v1/notifications/count-update/:id */
export const markAsRead = createAsyncThunk(
    'notifications/markAsRead',
    async (id, { dispatch, rejectWithValue }) => {
        try {
            await notificationService.updateNotificationCount(id);
            // Re-fetch so count & read_at are fresh
            dispatch(fetchNotifications());
            return id;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

// ── Slice ───────────────────────────────────────────────────────────────────────

const notificationSlice = createSlice({
    name: 'notifications',
    initialState: {
        items: [],
        count: 0,
        loading: false,
        error: null,
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchNotifications.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchNotifications.fulfilled, (state, action) => {
                state.loading = false;
                state.items = action.payload.items;
                state.count = action.payload.count;
            })
            .addCase(fetchNotifications.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    },
});

// ── Selectors ───────────────────────────────────────────────────────────────────

export const selectNotifications = (state) => state.notifications.items;
export const selectNotificationCount = (state) => state.notifications.count;
export const selectNotificationLoading = (state) => state.notifications.loading;

export default notificationSlice.reducer;
