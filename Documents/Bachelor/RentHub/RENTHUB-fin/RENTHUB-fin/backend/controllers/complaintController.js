const asyncHandler = require('express-async-handler');
const Complaint = require('../models/Complaint');
const Review = require('../models/Review');

// @desc    Create a new complaint
// @route   POST /api/complaints
// @access  Private/Admin
const createComplaint = asyncHandler(async (req, res) => {
  const { reviewId, type, title, message } = req.body;

  // Get review details with proper populate
  const review = await Review.findById(reviewId)
    .populate('user', 'firstName lastName')
    .populate('listing', 'title _id');
  
  if (!review) {
    res.status(404);
    throw new Error('Review not found');
  }

  // Create complaint
  const complaint = await Complaint.create({
    reviewId,
    userId: review.user._id,
    adminId: req.user._id,
    type,
    title,
    message,
    reviewDetails: {
      rating: review.rating,
      comment: review.comment,
      user: {
        firstName: review.user.firstName,
        lastName: review.user.lastName
      },
      listing: {
        title: review.listing ? review.listing.title : 'Annonce supprimée',
        _id: review.listing ? review.listing._id : 'unknown'
      }
    }
  });

  // Update review status to "verified" when a complaint is created
  await Review.findByIdAndUpdate(reviewId, { status: 'verified' });

  // If complaint type is deletion_notice, also delete the review
  if (type === 'deletion_notice') {
    await Review.findByIdAndDelete(reviewId);
  }

  res.status(201).json({
    message: 'Complaint created successfully',
    complaint
  });
});

// @desc    Get user complaints
// @route   GET /api/complaints/user
// @access  Private
const getUserComplaints = asyncHandler(async (req, res) => {
  const complaints = await Complaint.find({ userId: req.user._id })
    .populate('adminId', 'firstName lastName')
    .sort({ createdAt: -1 });

  res.json({ complaints });
});

// @desc    Mark complaint as read
// @route   PUT /api/complaints/:id/read
// @access  Private
const markComplaintAsRead = asyncHandler(async (req, res) => {
  const complaint = await Complaint.findById(req.params.id);

  if (!complaint) {
    res.status(404);
    throw new Error('Complaint not found');
  }

  // Check if complaint belongs to user
  if (complaint.userId.toString() !== req.user._id.toString()) {
    res.status(401);
    throw new Error('Not authorized');
  }

  complaint.read = true;
  complaint.status = 'read';
  await complaint.save();

  res.json({ message: 'Complaint marked as read' });
});

// @desc    Mark complaint as resolved
// @route   PUT /api/complaints/:id/resolved
// @access  Private
const markComplaintAsResolved = asyncHandler(async (req, res) => {
  const complaint = await Complaint.findById(req.params.id);

  if (!complaint) {
    res.status(404);
    throw new Error('Complaint not found');
  }

  // Check if complaint belongs to user
  if (complaint.userId.toString() !== req.user._id.toString()) {
    res.status(401);
    throw new Error('Not authorized');
  }

  complaint.status = 'resolved';
  await complaint.save();

  res.json({ message: 'Complaint marked as resolved' });
});

// @desc    Get complaint statistics
// @route   GET /api/complaints/stats
// @access  Private
const getComplaintStats = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  
  const stats = {
    total: await Complaint.countDocuments({ userId }),
    unread: await Complaint.countDocuments({ userId, read: false }),
    read: await Complaint.countDocuments({ userId, read: true }),
    pending: await Complaint.countDocuments({ userId, status: 'pending' }),
    resolved: await Complaint.countDocuments({ userId, status: 'resolved' })
  };

  res.json(stats);
});

module.exports = {
  createComplaint,
  getUserComplaints,
  markComplaintAsRead,
  markComplaintAsResolved,
  getComplaintStats
};
