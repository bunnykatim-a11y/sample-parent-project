const asyncHandler = require('express-async-handler');
const Child = require('../models/Child');
const Parent = require('../models/Parent');

// @desc    Add a new child
// @route   POST /api/child
// @access  Private (Parent only)
const addChild = asyncHandler(async (req, res) => {
    const { name, age, interests, strengths, weaknesses, screenTimeLimit, allowedTopics, restrictedTopics } = req.body;

    const child = await Child.create({
        parentId: req.user.id,
        name,
        age,
        interests,
        strengths,
        weaknesses,
        screenTimeLimit,
        allowedTopics,
        restrictedTopics
    });

    if (child) {
        // Add child to parent's children array
        await Parent.findByIdAndUpdate(req.user.id, { $push: { children: child._id } });
        res.status(201).json(child);
    } else {
        res.status(400);
        throw new Error('Invalid child data');
    }
});

// @desc    Get all children for logged in parent (or default for child mode)
// @route   GET /api/child
// @access  Private / Public (Child Mode)
const getChildren = asyncHandler(async (req, res) => {
    let parentId;
    if (req.user) {
        parentId = req.user.id;
    } else {
        // Fallback for Child Mode "Public" access - find the Default Parent
        const Parent = require('../models/Parent');
        const defaultParent = await Parent.findOne({ email: 'family@parentpal.local' });
        if (defaultParent) parentId = defaultParent._id;
    }

    if (!parentId) {
        return res.status(400).json({ message: "No family account found" });
    }

    const children = await Child.find({ parentId });
    res.status(200).json(children);
});

// @desc    Update child profile
// @route   PUT /api/child/:id
// @access  Private
const updateChild = asyncHandler(async (req, res) => {
    const child = await Child.findById(req.params.id);

    if (!child) {
        res.status(404);
        throw new Error('Child not found');
    }

    // Ensure user owns the child profile
    if (child.parentId.toString() !== req.user.id) {
        res.status(401);
        throw new Error('User not authorized');
    }

    const updatedChild = await Child.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
    });

    res.status(200).json(updatedChild);
});

// @desc    Get Single Child
// @route   GET /api/child/:id
// @access  Private
const getChild = asyncHandler(async (req, res) => {
    const child = await Child.findById(req.params.id);

    if (!child) {
        res.status(404);
        throw new Error('Child not found');
    }

    // Ensure user owns the child profile
    if (child.parentId.toString() !== req.user.id) {
        res.status(401);
        throw new Error('User not authorized');
    }

    res.status(200).json(child);
});


module.exports = {
    addChild,
    getChildren,
    updateChild,
    getChild
};
