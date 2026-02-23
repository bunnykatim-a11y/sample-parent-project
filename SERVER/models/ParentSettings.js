
const mongoose = require('mongoose');

const parentSettingsSchema = mongoose.Schema({
    parentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Parent',
        required: true
    },
    pinCode: {
        type: String,
        default: '1234'
    },
    timeRestrictions: {
        dayStart: { type: String, default: '08:00' },
        dayEnd: { type: String, default: '21:00' }
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('ParentSettings', parentSettingsSchema);
