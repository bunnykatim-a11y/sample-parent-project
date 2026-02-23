const express = require('express');
const router = express.Router();
const {
    addChild,
    getChildren,
    updateChild,
    getChild
} = require('../controllers/childController');
const { protect } = require('../middleware/authMiddleware');

// Public route for Child Mode to list children
// In a real app, this would be behind a "family token" middleware
router.get('/public/list', getChildren);

router.route('/').get(protect, getChildren).post(protect, addChild);
router.route('/:id').get(protect, getChild).put(protect, updateChild);

module.exports = router;
