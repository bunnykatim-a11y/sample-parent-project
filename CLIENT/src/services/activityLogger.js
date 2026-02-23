import api from './api';

/**
 * Logs a completed activity to the centralized system.
 * 
 * @param {Object} activityData
 * @param {string} activityData.childId - The unique ID of the child.
 * @param {string} activityData.childName - Name of the child.
 * @param {string} activityData.gameName - Name of the game/activity.
 * @param {string} activityData.gameType - Sub-type (e.g., 'Logic', 'Music').
 * @param {string} activityData.category - 'Education' or 'Talent'.
 * @param {number} activityData.xpEarned - XP awarded.
 * @param {number} activityData.score - Final score.
 * @param {number} activityData.duration - Duration in seconds.
 * @param {boolean} activityData.completed - Whether the session was finished.
 * @param {string} [activityData.level] - Difficulty level.
 * @param {Object} [activityData.metadata] - Extra data.
 */
export const logActivity = async (activityData) => {
    try {
        const payload = {
            ...activityData,
            timestamp: new Date().toISOString()
        };

        // Fallback for missing essential fields
        if (!payload.childName) payload.childName = 'Child';
        if (!payload.category) payload.category = 'Education';

        const response = await api.post('/activity/complete', payload);

        console.log(`[ActivityLogger] Successfully logged: ${payload.gameName}`, response.data);
        return response.data;
    } catch (error) {
        console.error('[ActivityLogger] Failed to log activity:', error);

        // Setup offline sync queue if needed (future feature)
        // For now, just return null to prevent app crash
        return null;
    }
};

export default logActivity;
