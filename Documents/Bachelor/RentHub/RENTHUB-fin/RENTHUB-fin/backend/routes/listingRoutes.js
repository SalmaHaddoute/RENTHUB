const express = require('express');
const router = express.Router();
const {
  getListings,
  getListingById,
  createListing,
  updateListing,
  deleteListing,
  updateListingStatus,
} = require('../controllers/listingController');
const { protect, admin } = require('../middleware/authMiddleware');

router.get('/', getListings);
router.get('/:id', getListingById);
router.post('/', protect, createListing);
router.put('/:id', protect, updateListing);
router.delete('/:id', protect, deleteListing);
router.patch('/:id/status', protect, admin, updateListingStatus);

module.exports = router;
