const express = require('express');
const router = express.Router();
const {
  createReview,
  getReviews,
  getAllReviewsForAdmin,
  approveReview,
  rejectReview,
  deleteReview,
  markReviewHelpful,
  replyToReview,
} = require('../controllers/reviewController');
const { protect, admin } = require('../middleware/authMiddleware');

// Public routes
router.get('/', getReviews);

// Protected routes
router.post('/', protect, createReview);
router.post('/:id/helpful', protect, markReviewHelpful);

// Admin routes
router.get('/admin', protect, admin, getAllReviewsForAdmin);
router.put('/:id/approve', protect, admin, approveReview);
router.put('/:id/reject', protect, admin, rejectReview);
router.delete('/:id', protect, admin, deleteReview);
router.post('/:id/reply', protect, admin, replyToReview);

module.exports = router;
