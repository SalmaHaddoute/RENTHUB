const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/heatmap').get(protect, admin, analyticsController.getHeatmapData);
router.route('/regions').get(protect, admin, analyticsController.getRegionStats);
router.route('/commissions').get(protect, admin, analyticsController.getCommissionData);
router.route('/reports').get(protect, admin, analyticsController.generateReports);

module.exports = router;
