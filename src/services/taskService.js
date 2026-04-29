import api from './api';

// ─── Constants ────────────────────────────────────────────────────────────────

export const PRIORITY = { Low: 'Low', Medium: 'Medium', High: 'High' };
export const STATUS = { Pending: '0', Completed: '1' };

// Map UI category label → API req_type value
export const CATEGORY_TO_REQ_TYPE = {
    Business: 'work',
    Personal: 'personal',
    Health: 'health',
    Finance: 'finance',
    Goals: 'goals',
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Build the ISO datetime string expected by the API.
 * When only a date string is given (YYYY-MM-DD) we default to 09:00 local time.
 */
export const toISODateTime = (dateStr, fallback = '09:00') => {
    if (!dateStr) return new Date().toISOString();
    // Already a full ISO string
    if (dateStr.includes('T')) return new Date(dateStr).toISOString();
    return new Date(`${dateStr}T${fallback}`).toISOString();
};

/**
 * Pull the YYYY-MM-DD portion from any date-like string – used for calendar date key matching.
 */
export const toDateKey = (dateStr) => {
    if (!dateStr) return null;
    try {
        return new Date(dateStr).toISOString().split('T')[0];
    } catch {
        return null;
    }
};

// ─── API ──────────────────────────────────────────────────────────────────────

const taskService = {
    /**
     * Fetch tasks from the calendar endpoint.
     * GET /task_new/task_calender
     * @returns {Promise<Object>} { success, assign_by: Task[], created_by: Task[] }
     */
    getTaskCalendar: async () => {
        const response = await api.get('/task_new/task_calender');
        return response.data;
    },

    /**
     * Create a new task.
     * POST /task_new/store
     * @param {Object} payload
     * @returns {Promise<Object>} API response
     */
    createTask: async (payload) => {
        const response = await api.post('/task_new/store', payload);
        return response.data;
    },

    /**
     * Fetch all events.
     * GET /api/v1/events
     * @returns {Promise<Object>} API response
     */
    getEvents: async () => {
        const response = await api.get('/events');
        return response.data;
    },

    /**
     * Create a new event.
     * POST /api/v1/events
     * @param {Object} payload
     * @returns {Promise<Object>} API response
     */
    createEvent: async (payload) => {
        const response = await api.post('/events', payload);
        return response.data;
    },

    /**
     * Fetch meeting list.
     * GET /zoom/list
     * @returns {Promise<Object>} API response
     */
    getMeetingList: async () => {
        const response = await api.get('/zoom/list');
        return response.data;
    },

    /**
     * Fetch checklist for a specific task.
     * GET /api/v1/task_new/get_checklist/:id
     * @param {string|number} taskId
     * @returns {Promise<Object>} API response
     */
    getChecklist: async (taskId) => {
        const response = await api.get(`/task_new/get_checklist/${taskId}`);
        return response.data;
    },

    /**
     * Add an item to a checklist.
     * POST /api/v1/task_new/add_checklist
     * @param {Object} payload
     * @returns {Promise<Object>} API response
     */
    addChecklistItem: async (payload) => {
        const response = await api.post('/task_new/add_checklist', payload);
        return response.data;
    },

    /**
     * Update the status of a checklist item.
     * POST /api/v1/task_new/checklist_status/:id
     * @param {string|number} id
     * @param {Object} payload
     * @returns {Promise<Object>} API response
     */
    updateChecklistItemStatus: async (id, payload) => {
        const response = await api.post(`/task_new/checklist_status/${id}`, payload);
        return response.data;
    },
};

export default taskService;
