const mongoose = require('mongoose');

const childSchema = mongoose.Schema({
    parentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Parent',
        required: true
    },
    name: {
        type: String,
        required: true
    },
    age: {
        type: Number,
        required: true,
        min: 5,
        max: 10
    },
    interests: [{ type: String }],
    strengths: [{ type: String }],
    weaknesses: [{ type: String }],
    screenTimeLimit: {
        weekday: { type: Number, default: 60 }, // minutes
        weekend: { type: Number, default: 120 }
    },
    allowedTopics: [{ type: String }],
    restrictedTopics: [{ type: String }],
    hiddenGames: [{ type: String }], // IDs of games to hide
    currentSessionMode: {
        type: String,
        enum: ['Story Only', 'Learning Only', 'Chat Disabled', 'Standard'],
        default: 'Standard'
    },
    usageStats: {
        dailyUsage: { type: Number, default: 0 },
        weeklyUsage: { type: Number, default: 0 },
        lastActive: { type: Date },
        xp: { type: Number, default: 0 },
        level: { type: Number, default: 1 }
    },
    activityLogs: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'ActivityLog'
    }]
}, {
    timestamps: true
});

const Child = mongoose.model('Child', childSchema);

module.exports = Child;
