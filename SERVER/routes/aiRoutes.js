const express = require('express');
const router = express.Router();
const { getAiActivity, getAiInsight, getAiStory } = require('../controllers/aiController');
const { protect } = require('../middleware/authMiddleware');

router.post('/activity', protect, getAiActivity);
router.post('/insight', protect, getAiInsight);
router.post('/story', protect, getAiStory);

module.exports = router;
