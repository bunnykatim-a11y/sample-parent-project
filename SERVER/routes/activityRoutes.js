const express = require('express');
const router = express.Router();
const { startActivity, completeActivity, getAllActivities, getActivitiesByChild } = require('../controllers/activityController');

router.post('/start', startActivity);
router.post('/complete', completeActivity);
router.get('/all', getAllActivities);
router.get('/child/:childId', getActivitiesByChild);

module.exports = router;
