
const mongoose = require('mongoose');

const activityLogSchema = mongoose.Schema({
    childId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Child',
        required: true
    },
    childName: {
        type: String,
        required: true
    },
    type: {
        type: String,
        enum: ['game', 'story', 'chat', 'learning'],
        required: true
    },
    gameType: {
        type: String, // e.g. 'Creativity', 'Logic', 'Music'
        default: 'General'
    },
    category: {
        type: String, // 'Education', 'Talent'
        required: true,
        default: 'Education'
    },
    title: {
        type: String,
        required: true
    },
    duration: {
        type: Number, // in seconds
        default: 0
    },
    score: {
        type: Number,
        default: 0
    },
    level: {
        type: String, // e.g., "Level 1", "Hard", "Age 5-6"
    },
    metadata: {
        type: Map,
        of: mongoose.Schema.Types.Mixed // Flexible storage for game-specific stats (themes, weak topics, etc.)
    },
    timestamp: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

const ActivityLog = mongoose.model('ActivityLog', activityLogSchema);

module.exports = ActivityLog;
