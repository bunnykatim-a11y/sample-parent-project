const asyncHandler = require('express-async-handler');
const ActivityLog = require('../models/ActivityLog');
const Child = require('../models/Child');

// @desc    Start an activity (optional: log start time or status)
// @route   POST /api/activity/start
// @access  Public (Child Mode) or Private
const startActivity = asyncHandler(async (req, res) => {
    const { childId, gameName, timestamp } = req.body;

    // For now, we can just acknowledge the start or create a "started" log
    // The user requirement specifically asked for this endpoint.
    // We could potentially return a session ID here if we wanted strict tracking.

    // Check if child exists
    const child = await Child.findById(childId);
    if (!child) {
        res.status(404);
        throw new Error('Child not found');
    }

    res.status(200).json({ message: 'Activity started', sessionId: Date.now() });
});

// @desc    Get all activities (for Parent Dashboard)
// @route   GET /api/activity/all
// @access  Private
const getAllActivities = asyncHandler(async (req, res) => {
    const activities = await ActivityLog.find({})
        .sort({ timestamp: -1 })
        .limit(100); // Limit to recent 100 for performance
    res.json(activities);
});

// @desc    Get activities by child
// @route   GET /api/activity/child/:childId
// @access  Private
const getActivitiesByChild = asyncHandler(async (req, res) => {
    const activities = await ActivityLog.find({ childId: req.params.childId })
        .sort({ timestamp: -1 });
    res.json(activities);
});

// @desc    Complete an activity and log stats
// @route   POST /api/activity/complete
// @access  Public (Child Mode) or Private
const completeActivity = asyncHandler(async (req, res) => {
    const { childId, childName, gameName, gameType, category, duration, score, level, timestamp, metadata } = req.body;

    if (!childId || !gameName) {
        res.status(400);
        throw new Error('Child ID and Game Name are required');
    }

    // Create Log
    const log = await ActivityLog.create({
        childId,
        childName: childName || 'Unknown', // Fallback if not provided
        type: 'game',
        title: gameName,
        gameType: gameType || 'General',
        category: category || 'Education',
        duration: duration || 0,
        score: score || 0,
        level: level?.toString() || 'Standard',
        metadata: metadata || {},
        timestamp: timestamp || Date.now()
    });

    // Update Child Stats (XP, Total Usage)
    const child = await Child.findById(childId);
    if (child) {
        // Simple XP Logic: Score * 1 + Log Bonus
        const xpEarned = (score || 0) + 10;

        // Update usage stats if they exist, or initialize them
        if (!child.usageStats) child.usageStats = {};
        child.usageStats.lastActive = Date.now();
        child.usageStats.dailyUsage = (child.usageStats.dailyUsage || 0) + (duration ? Math.floor(duration / 60) : 0);

        // Update XP
        child.usageStats.xp = (child.usageStats.xp || 0) + xpEarned;
        child.usageStats.level = Math.floor((child.usageStats.xp / 100)) + 1;

        child.activityLogs.push(log._id);
        await child.save();

        res.status(201).json({
            log,
            xpEarned,
            newTotalXp: child.usageStats.xp,
            newLevel: child.usageStats.level
        });
    } else {
        // If guest mode or child not found, still return the log
        res.status(201).json({ log, xpEarned: 0 });
    }
});

module.exports = {
    startActivity,
    completeActivity,
    getAllActivities,
    getActivitiesByChild
};
