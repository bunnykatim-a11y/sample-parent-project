
const jwt = require('jsonwebtoken');
const Parent = require('../models/Parent');
const asyncHandler = require('express-async-handler');

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '365d', // Long expiry for simple setup
    });
};

// @desc    Get or Create Default Family (No Login Mode)
// @route   POST /api/auth/family-access
// @access  Public
const accessFamily = asyncHandler(async (req, res) => {
    // Check if a default parent exists
    let parent = await Parent.findOne({ email: 'family@parentpal.local' });

    if (!parent) {
        // Create default parent
        parent = await Parent.create({
            email: 'family@parentpal.local',
            password: 'demo', // Not used but required by model
        });
    }

    res.json({
        _id: parent.id,
        email: parent.email,
        token: generateToken(parent.id),
    });
});

// @desc    Get parent data
// @route   GET /api/auth/me
// @access  Private
const getMe = asyncHandler(async (req, res) => {
    const parent = await Parent.findById(req.user.id).select('-password');
    res.status(200).json(parent);
});

// Old methods kept but not primary
const registerParent = asyncHandler(async (req, res) => {
    res.status(400).json({ message: "Registration disabled in this mode." });
});
const loginParent = asyncHandler(async (req, res) => {
    res.status(400).json({ message: "Login disabled in this mode." });
});

module.exports = {
    registerParent,
    loginParent,
    getMe,
    accessFamily
};
