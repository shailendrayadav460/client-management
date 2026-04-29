import { createSlice, createAsyncThunk, createSelector } from '@reduxjs/toolkit';
import taskService, { CATEGORY_TO_REQ_TYPE, toISODateTime } from '../../services/taskService';

// ─── Async Thunks ─────────────────────────────────────────────────────────────

/**
 * Load tasks (GET /task_new/task_calender).
 * Deduplicates assign_by[] + created_by[] by id.
 */
export const fetchTaskCalendar = createAsyncThunk(
    'tasks/fetchCalendar',
    async (_, { rejectWithValue }) => {
        try {
            const data = await taskService.getTaskCalendar();
            const combined = [
                ...(data.assign_by ?? []),
                ...(data.created_by ?? []),
            ];
            const seen = new Set();
            const unique = combined.filter(t => {
                if (seen.has(t.id)) return false;
                seen.add(t.id);
                return true;
            });
            return unique;
        } catch (err) {
            return rejectWithValue(
                err.response?.data?.message ?? err.message ?? 'Failed to load tasks'
            );
        }
    }
);

/**
 * Create a new task (POST /task_new/store).
 * Accepts UI-level formData; maps to API payload internally.
 */
export const createTask = createAsyncThunk(
    'tasks/create',
    async (formData, { rejectWithValue }) => {
        const apiPayload = {
            title: formData.title,
            description: formData.description,
            priority: formData.priority,
            status: formData.status === 'Completed' ? '1' : '0',
            start_time: toISODateTime(formData.date),
            end_time: toISODateTime(formData.date, '10:00'),
            assign_to: String(formData.assigned_to || ''),
            req_type: CATEGORY_TO_REQ_TYPE[formData.category] ?? 'work',
        };
        try {
            const response = await taskService.createTask(apiPayload);
            const serverTask = response?.task ?? response?.data ?? response;
            return {
                ...apiPayload,
                ...serverTask,
                id: serverTask?.id ?? `local-${Date.now()}`,
                category: formData.category,
                priority: formData.priority,
            };
        } catch (err) {
            return rejectWithValue(
                err.response?.data?.message ?? err.message ?? 'Failed to create task'
            );
        }
    }
);

// ─── Slice ────────────────────────────────────────────────────────────────────

const taskSlice = createSlice({
    name: 'tasks',
    initialState: {
        tasks: [],
        loading: false,
        error: null,
        activeTaskId: null,  // id of highlighted card
        activeTask: null,  // full task object shown in modal
        isTaskModalOpen: false,
    },
    reducers: {
        /**
         * Store the full task object and mark it as active.
         * Payload: a complete task object (not just id).
         */
        setActiveTask(state, action) {
            state.activeTask = action.payload;
            state.activeTaskId = action.payload?.id ?? null;
        },

        /** Open the task detail modal. */
        openTaskModal(state) {
            state.isTaskModalOpen = true;
        },

        /** Close the task detail modal and clear active selection. */
        closeTaskModal(state) {
            state.isTaskModalOpen = false;
            state.activeTask = null;
            state.activeTaskId = null;
        },

        /** Clear the task error banner */
        clearTaskError(state) {
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        // ── fetchTaskCalendar ────────────────────────────────────────────────
        builder
            .addCase(fetchTaskCalendar.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchTaskCalendar.fulfilled, (state, action) => {
                state.loading = false;
                state.tasks = action.payload;
            })
            .addCase(fetchTaskCalendar.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });

        // ── createTask ───────────────────────────────────────────────────────
        builder
            .addCase(createTask.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(createTask.fulfilled, (state, action) => {
                state.loading = false;
                state.tasks = [action.payload, ...state.tasks];
                // Auto-open detail for the new task
                state.activeTask = action.payload;
                state.activeTaskId = action.payload.id;
                state.isTaskModalOpen = true;
            })
            .addCase(createTask.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    },
});

export const {
    setActiveTask,
    openTaskModal,
    closeTaskModal,
    clearTaskError,
} = taskSlice.actions;

// ─── Base Selectors ───────────────────────────────────────────────────────────

export const selectTasks = (state) => state.tasks.tasks;
export const selectTaskLoading = (state) => state.tasks.loading;
export const selectTaskError = (state) => state.tasks.error;
export const selectActiveTaskId = (state) => state.tasks.activeTaskId;
export const selectActiveTask = (state) => state.tasks.activeTask;
export const selectIsTaskModalOpen = (state) => state.tasks.isTaskModalOpen;

// ─── Memoised Composed Selector ───────────────────────────────────────────────

/**
 * Returns the active task enriched with resolved user names.
 *
 * {
 *   ...task,
 *   assignedToName  : "Navigator Rahul",   // resolved from mappedUsers
 *   assignedByName  : "Advisor Name",      // resolved from mappedUsers
 * }
 */
export const selectActiveTaskResolved = createSelector(
    selectActiveTask,
    (state) => state.user.mappedUsers,
    (task, mappedUsers) => {
        if (!task) return null;

        const resolve = (id) => {
            if (!id) return null;
            const found = mappedUsers.find(u => String(u.id) === String(id));
            return found?.name ?? 'Unknown User';
        };

        // assign_to  → who the task is assigned TO
        // assign_by or created_by → who created / assigned it
        const assignedToId = task.assign_to ?? task.assign_to;
        const assignedById = task.assign_by ?? task.created_by ?? null;

        return {
            ...task,
            assignedToName: resolve(assignedToId),
            assignedByName: resolve(assignedById),
        };
    }
);

export default taskSlice.reducer;
