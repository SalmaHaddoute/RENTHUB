const express = require('express');
const router = express.Router();
const promoCodeController = require('../controllers/promoCodeController');
const { protect, admin } = require('../middleware/authMiddleware');

// Admin routes
router.route('/').post(protect, admin, promoCodeController.createPromoCode);
router.route('/').get(protect, admin, promoCodeController.getPromoCodes);
router.route('/:id').get(protect, admin, promoCodeController.getPromoCodeById);
router.route('/:id').put(protect, admin, promoCodeController.updatePromoCode);
router.route('/:id').delete(protect, admin, promoCodeController.deletePromoCode);

// User routes
router.route('/validate').post(protect, promoCodeController.validatePromoCode);
router.route('/apply').post(protect, promoCodeController.applyPromoCode);

module.exports = router;
