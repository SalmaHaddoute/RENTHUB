const express = require('express');
const router = express.Router();
const referralController = require('../controllers/referralController');
const { protect, admin } = require('../middleware/authMiddleware');

// User routes
router.route('/generate').post(protect, referralController.generateReferralCode);
router.route('/create').post(protect, referralController.createReferral);
router.route('/stats').get(protect, referralController.getReferralStats);
router.route('/complete').post(protect, referralController.completeReferral);
router.route('/leaderboard').get(protect, referralController.getLeaderboard);

// Admin routes
router.route('/').get(protect, admin, referralController.getAllReferrals);

module.exports = router;
