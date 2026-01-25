const express = require('express');
const router = express.Router();
const insuranceController = require('../controllers/insuranceController');
const { protect, admin } = require('../middleware/authMiddleware');

// User routes
router.route('/').post(protect, insuranceController.createInsurance);
router.route('/').get(protect, insuranceController.getUserInsurances);
router.route('/options').get(protect, insuranceController.getInsuranceOptions);
router.route('/:id').get(protect, insuranceController.getInsuranceById);
router.route('/:id/claim').post(protect, insuranceController.fileClaim);

// Admin routes
router.route('/all').get(protect, admin, insuranceController.getAllInsurances);
router.route('/:id/status').put(protect, admin, insuranceController.updateInsuranceStatus);
router.route('/:id/claims/:claimId/status').put(protect, admin, insuranceController.updateClaimStatus);

module.exports = router;
