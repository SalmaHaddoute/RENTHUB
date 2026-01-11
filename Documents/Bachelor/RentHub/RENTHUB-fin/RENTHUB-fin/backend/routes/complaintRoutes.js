const express = require('express');
const router = express.Router();
const {
  createComplaint,
  getUserComplaints,
  markComplaintAsRead,
  markComplaintAsResolved,
  getComplaintStats
} = require('../controllers/complaintController');
const { protect, admin } = require('../middleware/authMiddleware');

// Protected routes
router.post('/', protect, admin, createComplaint);
router.get('/user', protect, getUserComplaints);
router.put('/:id/read', protect, markComplaintAsRead);
router.put('/:id/resolved', protect, markComplaintAsResolved);
router.get('/stats', protect, getComplaintStats);

module.exports = router;
