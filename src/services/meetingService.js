import api from './api';

const meetingService = {
    /**
     * Fetch meeting list.
     * GET /zoom/getinvite
     * Note: The old client used /zoom/getinvite for the list shown in Zoom.js
     * @returns {Promise<Object>} API response
     */
    getMeetingList: async () => {
        const response = await api.get('zoom/getinvite');
        return response.data;
    },

    /**
     * Create a new meeting (event).
     * POST /events
     * Note: The old client used this endpoint for creating Zoom meetings from the calendar.
     * @param {Object} payload
     * @returns {Promise<Object>} API response
     */
    createMeeting: async (payload) => {
        // Appending /api/v1 as done in other areas or relying on baseURL if it already includes /api/v1
        // since api.js baseURL usually points to the api root.
        // Other services use '/events' assuming baseURL handles it.
        const response = await api.post('events', payload);
        return response.data;
    }
};

export default meetingService;
