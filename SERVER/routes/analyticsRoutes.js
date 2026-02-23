
const express = require('express');
const router = express.Router();
const asyncHandler = require('express-async-handler');
const ActivityLog = require('../models/ActivityLog');
const Child = require('../models/Child');
const { protect } = require('../middleware/authMiddleware');

// @desc    Get dashboard analytics
// @route   GET /api/analytics
const getAnalytics = asyncHandler(async (req, res) => {
    // For specific child or aggregated
    // If query ?childId=xxx then filter

    // Aggregate data
    const totalActivities = await ActivityLog.countDocuments();
    const activeChildren = await Child.countDocuments();

    // Weekly progress (activities in last 7 days)
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - 7);

    const weeklyActivityCount = await ActivityLog.countDocuments({
        createdAt: { $gte: weekStart }
    });

    // Recent logs
    const recentLogs = await ActivityLog.find().sort({ createdAt: -1 }).limit(5).populate('childId', 'name');

    // Subject Breakdown
    const logs = await ActivityLog.find({}).select('title type score');
    const subjects = { 'Math': 0, 'Language': 0, 'Science': 0, 'Art': 0, 'Logic': 0, 'Focus': 0 };

    logs.forEach(log => {
        const t = log.title || '';
        if (t.includes('Math') || t.includes('Numbers')) subjects['Math']++;
        else if (t.includes('Word') || t.includes('Story') || t.includes('Vocab')) subjects['Language']++;
        else if (t.includes('Science') || t.includes('Space') || t.includes('Nature') || t.includes('Body')) subjects['Science']++;
        else if (t.includes('Paint') || t.includes('Draw') || t.includes('Art')) subjects['Art']++;
        else if (t.includes('Memory') || t.includes('Puzzle') || t.includes('Brain')) subjects['Logic']++;
        else if (t.includes('Focus')) subjects['Focus']++;
    });

    const subjectBreakdown = Object.keys(subjects).map(key => ({ name: key, value: subjects[key] })).filter(s => s.value > 0);

    res.json({
        totalActivities,
        activeChildren,
        weeklyProgress: weeklyActivityCount,
        recentLogs,
        subjectBreakdown
    });
});

// @desc    Log activity
// @route   POST /api/analytics/log
const logActivity = asyncHandler(async (req, res) => {
    const { childId, type, title, duration, score, level, metadata } = req.body;

    const log = await ActivityLog.create({
        childId,
        type,
        title,
        duration,
        score,
        level,
        metadata
    });

    // Update usage stats for child?
    // Child model has usageStats... could update there too.

    res.status(201).json(log);
});

router.get('/', protect, getAnalytics);
router.post('/log', logActivity); // Public/Child accessible? Or protect with child token? For now open for simplicity or separate child logic
// To keep simple: Allow logging without strict parent auth if childId is valid?
// We will secure it lightly or assume internal use.

module.exports = router;
