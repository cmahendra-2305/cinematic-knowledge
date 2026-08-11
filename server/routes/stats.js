const express = require('express');
const router = express.Router();
const { getStats, updateStats } = require('../controllers/statsController');
const { protect } = require('../middleware/auth');

router.route('/')
  .get(getStats)
  .put(protect, updateStats);

module.exports = router;
