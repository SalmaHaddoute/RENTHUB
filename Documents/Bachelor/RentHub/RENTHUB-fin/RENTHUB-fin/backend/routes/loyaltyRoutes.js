const express = require('express');
const router = express.Router();
const loyaltyController = require('../controllers/loyaltyController');
const { protect, admin } = require('../middleware/authMiddleware');

// User routes
router.route('/').get(protect, loyaltyController.getUserLoyaltyProgram);
router.route('/add-points').post(protect, loyaltyController.addReservationPoints);
router.route('/add-review-points').post(protect, loyaltyController.addReviewPoints);
router.route('/redeem').post(protect, loyaltyController.redeemPoints);
router.route('/leaderboard').get(protect, loyaltyController.getLoyaltyLeaderboard);

// Admin routes
router.route('/stats').get(protect, admin, loyaltyController.getLoyaltyStats);

module.exports = router;
