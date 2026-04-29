import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import meetingService from '../../services/meetingService';

export const fetchMeetingList = createAsyncThunk(
    'meeting/fetchMeetingList',
    async (_, { rejectWithValue }) => {
        try {
            const response = await meetingService.getMeetingList();
            return response.data ?? response;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

export const createMeeting = createAsyncThunk(
    'meeting/createMeeting',
    async (meetingData, { rejectWithValue }) => {
        try {
            const response = await meetingService.createMeeting(meetingData);
            return response.data ?? response;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

const meetingSlice = createSlice({
    name: 'meeting',
    initialState: {
        meetings: [],
        loading: false,
        error: null,
    },
    reducers: {
        clearError: (state) => {
            state.error = null;
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchMeetingList.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchMeetingList.fulfilled, (state, action) => {
                state.loading = false;
                state.meetings = Array.isArray(action.payload) ? action.payload : [];
            })
            .addCase(fetchMeetingList.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(createMeeting.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(createMeeting.fulfilled, (state, action) => {
                state.loading = false;
                // Add the new meeting if it returns one
                if (action.payload) {
                    state.meetings.push(action.payload);
                }
            })
            .addCase(createMeeting.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    },
});

export const { clearError } = meetingSlice.actions;

export const selectMeetings = (state) => state.meeting.meetings;
export const selectMeetingLoading = (state) => state.meeting.loading;
export const selectMeetingError = (state) => state.meeting.error;

export default meetingSlice.reducer;
