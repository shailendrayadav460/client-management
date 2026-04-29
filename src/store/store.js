import { configureStore } from '@reduxjs/toolkit';
import userReducer from './slices/userSlice';
import taskReducer from './slices/taskSlice';
import authReducer from './slices/authSlice';
import financeReducer from './slices/financeSlice';
import paymentReducer from './slices/paymentSlice';
import notificationReducer from './slices/notificationSlice';
import chatReducer from './slices/chatSlice';
import meetingReducer from './slices/meetingSlice';
import reportReducer from './slices/reportSlice';

/**
 * Central Redux store.
 */
const store = configureStore({
    reducer: {
        auth: authReducer,
        user: userReducer,
        tasks: taskReducer,
        finance: financeReducer,
        payment: paymentReducer,
        notifications: notificationReducer,
        chat: chatReducer,
        meeting: meetingReducer,
        reports: reportReducer,
    },
});

export default store;
