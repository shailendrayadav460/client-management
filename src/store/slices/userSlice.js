import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import userService from '../../services/userService';

// ─── Async Thunks ─────────────────────────────────────────────────────────────

export const fetchUserProfile = createAsyncThunk(
    'user/fetchProfile',
    async (_, { rejectWithValue }) => {
        try {
            const data = await userService.getMe();
            const userDetail = data?.data ?? data;
            localStorage.setItem('userDetail', JSON.stringify(userDetail));
            return userDetail;
        } catch (err) {
            return rejectWithValue(
                err.response?.data?.message ?? err.message ?? 'Failed to fetch profile'
            );
        }
    }
);

export const updateProfile = createAsyncThunk(
    'user/updateProfile',
    async ({ id, data }, { rejectWithValue }) => {
        try {
            const response = await userService.updateProfile(id, data);
            return response.data ?? response;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

export const uploadAvatar = createAsyncThunk(
    'user/uploadAvatar',
    async (formData, { rejectWithValue }) => {
        try {
            const response = await userService.uploadAvatar(formData);
            return response.data ?? response;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

// ─── Slice ────────────────────────────────────────────────────────────────────

const userSlice = createSlice({
    name: 'user',
    initialState: {
        currentUser: JSON.parse(localStorage.getItem('userDetail')) || null,
        mappedUsers: [],   // [{ id: string, name: string }]
        loading: false,
        error: null,
    },
    reducers: {
        clearUser(state) {
            state.currentUser = null;
            state.mappedUsers = [];
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchUserProfile.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchUserProfile.fulfilled, (state, action) => {
                state.loading = false;
                state.currentUser = action.payload;

                // Extract + normalise mappings
                const rawMappings = action.payload?.mappings ?? [];
                state.mappedUsers = rawMappings
                    .filter(u => u.id && u.name)
                    .map(u => ({
                        id: String(u.id),
                        name: u.name,
                        avatar: u.avatar || u.profile_image,
                        role: u.role === 'LIFE_NAVIGATOR' ? 'Life Navigator' : 'Professional'
                    }));
            })
            .addCase(fetchUserProfile.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(updateProfile.fulfilled, (state, action) => {
                state.currentUser = action.payload;
            })
            .addCase(uploadAvatar.fulfilled, (state, action) => {
                state.currentUser = action.payload;
            });
    },
});

export const { clearUser } = userSlice.actions;

// ─── Selectors ────────────────────────────────────────────────────────────────

export const selectCurrentUser = (state) => state.user.currentUser;
export const selectMappedUsers = (state) => state.user.mappedUsers;
export const selectUserLoading = (state) => state.user.loading;
export const selectUserError = (state) => state.user.error;

export const selectUserNameById = (id) => (state) => {
    const match = state.user.mappedUsers.find(u => u.id === String(id));
    return match?.name ?? id ?? '—';
};

export default userSlice.reducer;
