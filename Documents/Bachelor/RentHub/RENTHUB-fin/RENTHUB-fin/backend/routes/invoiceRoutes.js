const express = require('express');
const router = express.Router();
const invoiceController = require('../controllers/invoiceController');
const { protect, admin } = require('../middleware/authMiddleware');

// Admin routes
router.route('/').post(protect, admin, invoiceController.createInvoice);
router.route('/').get(protect, admin, invoiceController.getInvoices);
router.route('/generate-commissions').post(protect, admin, invoiceController.generateCommissionInvoices);

// User routes
router.route('/user').get(protect, invoiceController.getUserInvoices);
router.route('/:id').get(protect, invoiceController.getInvoiceById);
router.route('/:id').delete(protect, admin, invoiceController.deleteInvoice);
router.route('/:id/status').put(protect, admin, invoiceController.updateInvoiceStatus);

module.exports = router;
