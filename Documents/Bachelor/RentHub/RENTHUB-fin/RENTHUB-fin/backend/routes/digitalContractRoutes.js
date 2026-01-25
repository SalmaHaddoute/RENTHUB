const express = require('express');
const router = express.Router();
const digitalContractController = require('../controllers/digitalContractController');
const { protect, admin } = require('../middleware/authMiddleware');

// User routes
router.route('/').post(protect, digitalContractController.createDigitalContract);
router.route('/').get(protect, digitalContractController.getUserContracts);
router.route('/:id').get(protect, digitalContractController.getContractById);
router.route('/:id/sign').post(protect, digitalContractController.signContract);
router.route('/:id/pdf').get(protect, digitalContractController.generateContractPDF);

// Admin routes
router.route('/all').get(protect, admin, digitalContractController.getAllContracts);
router.route('/:id/status').put(protect, admin, digitalContractController.updateContractStatus);

module.exports = router;
