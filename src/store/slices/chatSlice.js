import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import chatService from '../../services/chatService';

export const fetchChats = createAsyncThunk(
    'chat/fetchChats',
    async (params, { rejectWithValue }) => {
        try {
            const response = await chatService.getChats(params);
            return response.data ?? response;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

export const fetch1to1Messages = createAsyncThunk(
    'chat/fetch1to1Messages',
    async ({ sender_id, receiver_id }, { rejectWithValue }) => {
        try {
            const response = await chatService.get1to1Messages(sender_id, receiver_id);
            let groupsArray = response.data ?? response;

            if (response.data && response.data.data) {
                groupsArray = response.data.data;
            }

            let messagesArray = [];

            if (Array.isArray(groupsArray)) {
                let targetGroup = null;
                for (const group of groupsArray) {
                    if (group.users && Array.isArray(group.users)) {
                        const hasPartner = group.users.some(u =>
                            String(u.id) === String(receiver_id) ||
                            String(u.oid) === String(receiver_id)
                        );
                        if (hasPartner) {
                            targetGroup = group;
                            // If it's a 1-to-1 group (1 remote user), favor it. Otherwise just use it.
                            if (group.users.length === 1) break;
                        }
                    }
                }

                if (targetGroup && Array.isArray(targetGroup.messages)) {
                    messagesArray = targetGroup.messages;
                }
            }

            return { partnerId: receiver_id, messages: messagesArray };
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

export const send1to1Message = createAsyncThunk(
    'chat/send1to1Message',
    async (messageData, { rejectWithValue, dispatch }) => {
        try {
            const response = await chatService.sendMessage1to1(messageData);
            const savedMsg = response.data ?? response;
            dispatch(addMessage({ partnerId: messageData.receiver_id, message: savedMsg }));
            return savedMsg;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

export const markAsSeen = createAsyncThunk(
    'chat/markAsSeen',
    async ({ sender_id, receiver_id }, { rejectWithValue }) => {
        try {
            await chatService.markAsSeen(sender_id, receiver_id);
            return { partnerId: receiver_id };
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

const chatSlice = createSlice({
    name: 'chat',
    initialState: {
        chats: [],
        loading: false,
        error: null,
    },
    reducers: {
        addMessageToGroup: (state, action) => {
            const { groupId, message } = action.payload;

            if (!groupId) return;

            const chatIndex = state.chats.findIndex(c => String(c.id) === String(groupId));
            if (chatIndex === -1) return;

            if (!Array.isArray(state.chats[chatIndex].messages)) {
                state.chats[chatIndex].messages = [];
            }

            // Check for duplicates
            const isDuplicate = state.chats[chatIndex].messages.some(m => {
                if (m.id && message.id && String(m.id) === String(message.id)) return true;

                const mTime = m.created_at || m.timestamp;
                const msgTime = message.created_at || message.timestamp;

                return m.message === message.message && mTime === msgTime;
            });

            if (!isDuplicate) {
                state.chats[chatIndex].messages.push({
                    ...message,
                    created_at: message.created_at || message.timestamp
                });
            }
        },
        updateChatList: (state, action) => {
            const updatedChat = action.payload;
            const index = state.chats.findIndex(c => String(c.id) === String(updatedChat.id));
            if (index !== -1) {
                state.chats[index] = { ...state.chats[index], ...updatedChat };
            }
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchChats.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchChats.fulfilled, (state, action) => {
                state.loading = false;
                state.chats = action.payload;
            })
            .addCase(fetchChats.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(fetch1to1Messages.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetch1to1Messages.fulfilled, (state, action) => {
                state.loading = false;
                const { partnerId, messages } = action.payload;
                state.messages[partnerId] = messages;
            })
            .addCase(fetch1to1Messages.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(markAsSeen.fulfilled, (state, action) => {
                const { partnerId } = action.payload;
                // Old behavior mock, can adapt later if backend actually uses this
            });
    },
});

export const { addMessageToGroup, updateChatList } = chatSlice.actions;

export const selectChatData = (state) => state.chat.chats;
export const selectChatLoading = (state) => state.chat.loading;
export const selectChatError = (state) => state.chat.error;

export default chatSlice.reducer;

