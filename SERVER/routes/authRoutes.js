
const express = require('express');
const router = express.Router();
const {
    accessFamily,
    getMe,
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

router.post('/family-access', accessFamily);
router.post('/register', (req, res) => res.status(400).json({ message: 'Use family access' }));
router.post('/login', (req, res) => res.status(400).json({ message: 'Use family access' }));
router.get('/me', protect, getMe);

module.exports = router;
