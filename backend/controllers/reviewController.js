const asyncHandler = require('express-async-handler');
const Review = require('../models/Review');

// @desc    Create a new review
// @route   POST /api/reviews
// @access  Private
const createReview = asyncHandler(async (req, res) => {
  const { rating, title, comment, serviceType } = req.body;

  // Validation
  if (!rating || !title || !comment || !serviceType) {
    res.status(400);
    throw new Error('Tous les champs sont requis');
  }

  if (rating < 1 || rating > 5) {
    res.status(400);
    throw new Error('La note doit être entre 1 et 5');
  }

  // Create review
  const review = new Review({
    user: req.user._id,
    rating,
    title,
    comment,
    serviceType,
  });

  const createdReview = await review.save();
  
  // Populate user info
  await createdReview.populate('user', 'firstName lastName email');
  
  res.status(201).json(createdReview);
});

// @desc    Get all reviews (with pagination and filters)
// @route   GET /api/reviews
// @access  Public
const getReviews = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const serviceType = req.query.serviceType;
  const rating = req.query.rating;
  const sortBy = req.query.sortBy || 'createdAt';
  const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;

  // Build filter
  const filter = { isApproved: true };
  
  if (serviceType) {
    filter.serviceType = serviceType;
  }
  
  if (rating) {
    filter.rating = parseInt(rating);
  }

  // Build sort
  const sort = {};
  sort[sortBy] = sortOrder;

  const skip = (page - 1) * limit;

  const reviews = await Review.find(filter)
    .populate('user', 'firstName lastName')
    .sort(sort)
    .skip(skip)
    .limit(limit);

  const total = await Review.countDocuments(filter);

  res.json({
    reviews,
    currentPage: page,
    totalPages: Math.ceil(total / limit),
    totalReviews: total,
  });
});

// @desc    Get all reviews for admin (including non-approved)
// @route   GET /api/reviews/admin
// @access  Private/Admin
const getAllReviewsForAdmin = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const status = req.query.status;
  const sortBy = req.query.sortBy || 'createdAt';
  const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;

  // Build filter
  const filter = {};
  
  if (status === 'pending') {
    filter.isApproved = false;
  } else if (status === 'approved') {
    filter.isApproved = true;
  }

  // Build sort
  const sort = {};
  sort[sortBy] = sortOrder;

  const skip = (page - 1) * limit;

  const reviews = await Review.find(filter)
    .populate('user', 'firstName lastName email')
    .sort(sort)
    .skip(skip)
    .limit(limit);

  const total = await Review.countDocuments(filter);

  res.json({
    reviews,
    currentPage: page,
    totalPages: Math.ceil(total / limit),
    totalReviews: total,
  });
});

// @desc    Approve a review
// @route   PUT /api/reviews/:id/approve
// @access  Private/Admin
const approveReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);

  if (!review) {
    res.status(404);
    throw new Error('Review non trouvée');
  }

  review.isApproved = true;
  await review.save();

  res.json({ message: 'Review approuvée avec succès' });
});

// @desc    Reject a review
// @route   PUT /api/reviews/:id/reject
// @access  Private/Admin
const rejectReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);

  if (!review) {
    res.status(404);
    throw new Error('Review non trouvée');
  }

  review.isApproved = false;
  review.status = 'rejected';
  await review.save();

  res.json({ message: 'Review rejetée avec succès' });
});

// @desc    Delete a review
// @route   DELETE /api/reviews/:id
// @access  Private/Admin
const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);

  if (!review) {
    res.status(404);
    throw new Error('Review non trouvée');
  }

  await review.deleteOne();
  res.json({ message: 'Review supprimée avec succès' });
});

// @desc    Mark review as helpful
// @route   POST /api/reviews/:id/helpful
// @access  Private
const markReviewHelpful = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);

  if (!review) {
    res.status(404);
    throw new Error('Review non trouvée');
  }

  // Check if user already marked as helpful
  const alreadyHelpful = review.helpful.includes(req.user._id);
  
  if (alreadyHelpful) {
    // Remove from helpful
    review.helpful = review.helpful.filter(id => id.toString() !== req.user._id.toString());
  } else {
    // Add to helpful
    review.helpful.push(req.user._id);
  }

  await review.save();
  
  res.json({ 
    helpful: review.helpful.length,
    isHelpful: !alreadyHelpful
  });
});

// @desc    Reply to a review
// @route   POST /api/reviews/:id/reply
// @access  Private/Admin
const replyToReview = asyncHandler(async (req, res) => {
  const { text } = req.body;

  if (!text) {
    res.status(400);
    throw new Error('Le texte de la réponse est requis');
  }

  const review = await Review.findById(req.params.id);

  if (!review) {
    res.status(404);
    throw new Error('Review non trouvée');
  }

  review.reply = {
    text,
    author: req.user._id,
    createdAt: new Date(),
  };

  await review.save();
  
  await review.populate('reply.author', 'firstName lastName');
  
  res.json(review);
});

module.exports = {
  createReview,
  getReviews,
  getAllReviewsForAdmin,
  approveReview,
  rejectReview,
  deleteReview,
  markReviewHelpful,
  replyToReview,
};
