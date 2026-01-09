const express = require('express');
const router = express.Router();
const {
  getAdminMessages,
  markMessageAsRead,
} = require('../controllers/adminMessageController');
const { protect } = require('../middleware/authMiddleware');

// Protected routes
router.get('/messages', protect, getAdminMessages);
router.put('/messages/:id/read', protect, markMessageAsRead);

module.exports = router;
