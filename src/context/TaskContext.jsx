import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import taskService, { toDateKey, CATEGORY_TO_REQ_TYPE, toISODateTime } from '../services/taskService';
import api from '../services/api';

// ─── Context ──────────────────────────────────────────────────────────────────

const TaskContext = createContext(null);

// ─── Provider ─────────────────────────────────────────────────────────────────

export function TaskProvider({ children }) {
    // ── Task list state ───────────────────────────────────────────────────────
    const [tasks, setTasks] = useState([]);
    const [loadingTasks, setLoadingTasks] = useState(false);
    const [taskError, setTaskError] = useState(null);

    // ── Active task (single-select) ───────────────────────────────────────────
    const [activeTaskId, setActiveTaskId] = useState(null);

    // ── User mapping (from /users/me → mappings) ──────────────────────────────
    const [mappedUsers, setMappedUsers] = useState([]);   // [{ id, name }]
    const [loadingUsers, setLoadingUsers] = useState(false);
    const [loggedInUser, setLoggedInUser] = useState(null); // full profile object

    // ─────────────────────────────────────────────────────────────────────────
    // 1. Load user profile + mappings
    // ─────────────────────────────────────────────────────────────────────────
    const fetchUserMappings = useCallback(async () => {
        setLoadingUsers(true);
        try {
            const response = await api.get('/users/me');
            // API shape: { data: { id, name, mappings: [{ id, name }] } }
            const userData = response.data?.data || response.data;
            setLoggedInUser(userData);

            // Extract user list from mappings array
            const mappings = userData?.mappings || [];
            // Normalise: keep only { id, name }, filter out empty entries
            const users = mappings
                .filter(u => u.id && u.name)
                .map(u => ({ id: String(u.id), name: u.name }));

            setMappedUsers(users);
        } catch (err) {
            console.error('Failed to fetch user mappings', err);
            // Non-fatal — the form will still show a text fallback
        } finally {
            setLoadingUsers(false);
        }
    }, []);

    // ─────────────────────────────────────────────────────────────────────────
    // 2. Load tasks from calendar API
    // ─────────────────────────────────────────────────────────────────────────
    const fetchTasks = useCallback(async () => {
        setLoadingTasks(true);
        setTaskError(null);
        try {
            const data = await taskService.getTaskCalendar();
            // API returns { assign_by: [], created_by: [] }
            const combined = [
                ...(data.assign_by || []),
                ...(data.created_by || []),
            ];
            // Deduplicate by id
            const seen = new Set();
            const unique = combined.filter((t) => {
                if (seen.has(t.id)) return false;
                seen.add(t.id);
                return true;
            });
            setTasks(unique);
        } catch (err) {
            console.error('Failed to fetch tasks', err);
            setTaskError(err.response?.data?.message || 'Failed to load tasks.');
        } finally {
            setLoadingTasks(false);
        }
    }, []);

    // On mount: fetch both in parallel
    useEffect(() => {
        fetchUserMappings();
        fetchTasks();
    }, [fetchTasks, fetchUserMappings]);

    // ─────────────────────────────────────────────────────────────────────────
    // 3. Toggle active task (only one at a time)
    // ─────────────────────────────────────────────────────────────────────────
    const selectTask = useCallback((taskId) => {
        setActiveTaskId(prev => (prev === taskId ? null : taskId)); // click same → deselect
    }, []);

    // ─────────────────────────────────────────────────────────────────────────
    // 4. Create task with optimistic update + rollback
    // ─────────────────────────────────────────────────────────────────────────
    /**
     * @param {{
     *   title        : string,
     *   description  : string,
     *   category     : string,   // UI label e.g. 'Goals'
     *   priority     : 'Low'|'Medium'|'High',
     *   date         : string,   // YYYY-MM-DD
     *   assigned_to  : string,   // user ID (string)
     *   status       : 'Pending'|'Completed',
     * }} formData
     */
    const addTask = useCallback(async (formData) => {
        const tempId = `temp-${Date.now()}`;

        // ── Optimistic task for instant UI ────────────────────────────────────
        const optimisticTask = {
            id: tempId,
            title: formData.title,
            description: formData.description,
            priority: formData.priority,
            status: formData.status === 'Completed' ? 1 : 0,
            start_time: toISODateTime(formData.date),
            end_time: toISODateTime(formData.date, '10:00'),
            assign_to: String(formData.assigned_to || ''),
            req_type: CATEGORY_TO_REQ_TYPE[formData.category] || 'work',
            category: formData.category,
            stages: 'new',
            _optimistic: true,
        };

        setTasks(prev => [optimisticTask, ...prev]);

        // ── Real payload ──────────────────────────────────────────────────────
        const apiPayload = {
            title: formData.title,
            description: formData.description,
            priority: formData.priority,
            status: formData.status === 'Completed' ? '1' : '0',
            start_time: toISODateTime(formData.date),
            end_time: toISODateTime(formData.date, '10:00'),
            assign_to: String(formData.assigned_to || ''),
            req_type: CATEGORY_TO_REQ_TYPE[formData.category] || 'work',
        };

        try {
            const responseData = await taskService.createTask(apiPayload);
            const serverTask = responseData?.task || responseData?.data || responseData;

            setTasks(prev =>
                prev.map(t =>
                    t.id === tempId
                        ? {
                            ...optimisticTask,
                            ...serverTask,
                            id: serverTask?.id || tempId,
                            category: formData.category,
                            _optimistic: false,
                        }
                        : t
                )
            );
        } catch (err) {
            // Rollback
            setTasks(prev => prev.filter(t => t.id !== tempId));
            throw err;
        }
    }, []);

    // ─────────────────────────────────────────────────────────────────────────

    return (
        <TaskContext.Provider
            value={{
                // Tasks
                tasks,
                loadingTasks,
                taskError,
                fetchTasks,
                addTask,

                // Active task
                activeTaskId,
                selectTask,

                // User mappings
                loggedInUser,
                mappedUsers,
                loadingUsers,
            }}
        >
            {children}
        </TaskContext.Provider>
    );
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useTaskContext() {
    const ctx = useContext(TaskContext);
    if (!ctx) throw new Error('useTaskContext must be used inside <TaskProvider>');
    return ctx;
}

export default TaskContext;
