const asyncHandler = require('express-async-handler');
const Child = require('../models/Child');
const { generateActivity, analyzeInsight, generateStory, chatSafe } = require('../services/aiService');

// @desc    Generate a learning activity (Parent Dashboard)
// @route   POST /api/ai/activity
// @access  Private (Parent)
const getAiActivity = asyncHandler(async (req, res) => {
    const { childId, query } = req.body;

    const child = await Child.findById(childId);
    if (!child) {
        res.status(404);
        throw new Error('Child not found');
    }

    // Check ownership
    if (child.parentId.toString() !== req.user.id) {
        res.status(401);
        throw new Error('Unauthorized');
    }

    try {
        const activity = await generateActivity(child, query);
        res.json(activity);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'AI Generation Failed' });
    }
});

// @desc    Analyze parent feedback (Insight)
// @route   POST /api/ai/insight
// @access  Private (Parent)
const getAiInsight = asyncHandler(async (req, res) => {
    const { childId, feedback } = req.body;

    const child = await Child.findById(childId);
    if (!child) {
        res.status(404);
        throw new Error('Child not found');
    }

    // Check ownership
    if (child.parentId.toString() !== req.user.id) {
        res.status(401);
        throw new Error('Unauthorized');
    }

    try {
        const insight = await analyzeInsight(child, feedback);
        res.json(insight);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'AI Analysis Failed' });
    }
});

// @desc    Generate Story (Child Mode)
// @route   POST /api/ai/story
// @access  Public (Child Mode)
const getAiStory = asyncHandler(async (req, res) => {
    const { childId, topic } = req.body; // Added topic from request

    const child = await Child.findById(childId);
    if (!child) {
        res.status(404);
        throw new Error('Child not found');
    }

    try {
        // Pass topic to service if available
        const story = await generateStory(child, topic);
        res.json(story);
    } catch (error) {
        console.error(error);
        res.status(500).json({ title: "Story Error", content: "Sorry, I couldn't write a story right now." });
    }
});

// @desc    Chat safe with child
// @route   POST /api/ai/chat
// @access  Public (Child Mode)
const getAiChat = asyncHandler(async (req, res) => {
    const { childId, message, history } = req.body;

    const child = await Child.findById(childId);
    if (!child) {
        res.status(404);
        throw new Error('Child not found');
    }

    try {
        const response = await chatSafe(child, message, history);
        res.json({ response });
    } catch (error) {
        console.error(error);
        res.status(500).json({ response: "I'm sleepy... let's talk later!" });
    }
});

module.exports = {
    getAiActivity,
    getAiInsight,
    getAiStory,
    getAiChat
};
