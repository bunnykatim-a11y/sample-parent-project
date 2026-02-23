const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');

// Placeholder for parent-specific routes (e.g. settings, subscription)
router.get('/settings', protect, (req, res) => {
    res.json({ message: 'Parent settings' });
});

module.exports = router;
